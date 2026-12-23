import { useEffect, useState } from "react";

import PinModal from "./components/PinModal";
import TimeUpScreen from "./components/TimeUpScreen";

import SetupScreen from "./pages/SetupScreen";
import KidHome from "./pages/KidHome";
import SubcategoryScreen from "./pages/SubcategoryScreen";
import VideoScreen from "./pages/VideoScreen";
import ParentDashboard from "./pages/ParentDashboard";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export default function App() {
  const [profiles, setProfiles] = useState(() =>
    readStorage("kidtube_profiles", [])
  );

  const [activeProfile, setActiveProfile] = useState(() => {
    const savedProfiles = readStorage("kidtube_profiles", []);
    return savedProfiles.length > 0 ? savedProfiles[0] : null;
  });

  const [timerMinutes, setTimerMinutes] = useState(() =>
    readStorage("kidtube_timer_minutes", 15)
  );

  const [secondsLeft, setSecondsLeft] = useState(() => {
    const savedMinutes = readStorage("kidtube_timer_minutes", 15);
    return savedMinutes * 60;
  });

  const [history, setHistory] = useState(() =>
    readStorage("kidtube_history", [])
  );

  const [screen, setScreen] = useState(() => {
    const savedProfiles = readStorage("kidtube_profiles", []);
    return savedProfiles.length > 0 ? "home" : "setup";
  });

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [warningDismissed, setWarningDismissed] = useState(false);

  /*
    Session countdown runs in Kid Mode only.
    It pauses while the parent dashboard is open.
  */
  useEffect(() => {
    const timerShouldRun =
      screen === "home" ||
      screen === "subcategory" ||
      screen === "video";

    if (!timerShouldRun || timeUp) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds <= 1) {
          window.clearInterval(interval);
          setTimeUp(true);
          return 0;
        }

        return currentSeconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [screen, timeUp]);

  function finishSetup(profile, minutes) {
    const newProfiles = [profile];

    setProfiles(newProfiles);
    setActiveProfile(profile);
    setTimerMinutes(minutes);
    setSecondsLeft(minutes * 60);
    setScreen("home");

    saveStorage("kidtube_profiles", newProfiles);
    saveStorage("kidtube_timer_minutes", minutes);
    saveStorage("kidtube_history", []);
  }

  function openParentGate() {
    setParentGateOpen(true);
  }

  function closeParentGate() {
    setParentGateOpen(false);
  }

  function unlockParentDashboard() {
    setParentGateOpen(false);
    setScreen("dashboard");
  }

  function selectCategory(category) {
    setSelectedCategory(category);
    setSelectedSubcategory(null);
    setScreen("subcategory");
  }

  function selectSubcategory(subcategory) {
    setSelectedSubcategory(subcategory);
    setScreen("video");
  }

  function returnToHome() {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setScreen("home");
  }

  function returnToSubcategory() {
    setSelectedSubcategory(null);
    setScreen("subcategory");
  }

  function completeVideo() {
    if (!activeProfile || !selectedCategory || !selectedSubcategory) {
      returnToHome();
      return;
    }

    const completedVideo = {
      id: `${Date.now()}-${Math.random()}`,
      profileId: activeProfile.id,
      categoryId: selectedCategory.id,
      categoryName: selectedCategory.name,
      subcategory: selectedSubcategory,
      icon: selectedCategory.icon,
      completedAt: new Date().toISOString(),
    };

    const updatedHistory = [...history, completedVideo];

    setHistory(updatedHistory);
    saveStorage("kidtube_history", updatedHistory);

    /*
      Important anti-infinite-scroll behavior:
      video completion returns to subcategories,
      not to another automatic video.
    */
    returnToSubcategory();
  }

  function updateTimer(minutes) {
    setTimerMinutes(minutes);
    saveStorage("kidtube_timer_minutes", minutes);
  }

  function addFiveMinutes() {
    setSecondsLeft((current) => current + 5 * 60);
    setTimeUp(false);
    setWarningDismissed(false);
  }

  function switchProfile(profile) {
    setActiveProfile(profile);
  }

  function addProfile(profile) {
    const updatedProfiles = [...profiles, profile];

    setProfiles(updatedProfiles);
    setActiveProfile(profile);

    saveStorage("kidtube_profiles", updatedProfiles);
  }

  function unlockFromTimeUp() {
    setParentGateOpen(true);
  }

  function showTimeWarning() {
    return (
      !warningDismissed &&
      secondsLeft > 0 &&
      secondsLeft <= 120 &&
      !timeUp &&
      screen !== "dashboard"
    );
  }

  if (timeUp) {
    return (
      <>
        <TimeUpScreen onUnlock={unlockFromTimeUp} />

        {parentGateOpen && (
          <PinModal
            title="Parent Unlock Required"
            onCancel={closeParentGate}
            onSuccess={unlockParentDashboard}
          />
        )}
      </>
    );
  }

  return (
    <>
      {showTimeWarning() && (
        <div className="two-minute-warning">
          <span>⏳</span>
          <div>
            <strong>Only 2 minutes left!</strong>
            <p>Choose your last activity carefully.</p>
          </div>
          <button onClick={() => setWarningDismissed(true)}>Okay</button>
        </div>
      )}

      {screen === "setup" && (
        <SetupScreen onComplete={finishSetup} />
      )}

      {screen === "home" && activeProfile && (
        <KidHome
          profile={activeProfile}
          secondsLeft={secondsLeft}
          onParent={openParentGate}
          onCategorySelect={selectCategory}
        />
      )}

      {screen === "subcategory" && selectedCategory && (
        <SubcategoryScreen
          category={selectedCategory}
          secondsLeft={secondsLeft}
          onParent={openParentGate}
          onBack={returnToHome}
          onSubcategorySelect={selectSubcategory}
        />
      )}

      {screen === "video" &&
        selectedCategory &&
        selectedSubcategory && (
          <VideoScreen
            category={selectedCategory}
            subcategory={selectedSubcategory}
            secondsLeft={secondsLeft}
            onParent={openParentGate}
            onComplete={completeVideo}
          />
        )}

      {screen === "dashboard" && activeProfile && (
        <ParentDashboard
          profiles={profiles}
          activeProfile={activeProfile}
          history={history}
          timerMinutes={timerMinutes}
          onClose={() => setScreen("home")}
          onTimerChange={updateTimer}
          onAddFiveMinutes={addFiveMinutes}
          onChangeProfile={switchProfile}
          onAddProfile={addProfile}
        />
      )}

      {parentGateOpen && !timeUp && (
        <PinModal
          title="Parent Check"
          onCancel={closeParentGate}
          onSuccess={unlockParentDashboard}
        />
      )}
    </>
  );
}
