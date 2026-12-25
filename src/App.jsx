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
    readStorage("kidtube_profiles", []),
  );
  const [activeProfile, setActiveProfile] = useState(() => {
    const saved = readStorage("kidtube_profiles", []);
    return saved.length > 0 ? saved[0] : null;
  });

  const [timerMinutes, setTimerMinutes] = useState(() =>
    readStorage("kidtube_timer_minutes", 15),
  );
  const [secondsLeft, setSecondsLeft] = useState(() => timerMinutes * 60);

  const [history, setHistory] = useState(() =>
    readStorage("kidtube_history", []),
  );
  // NEW: Session tracking state
  const [sessions, setSessions] = useState(() =>
    readStorage("kidtube_sessions", []),
  );
  const [currentSessionStart, setCurrentSessionStart] = useState(null);

  const [screen, setScreen] = useState(() =>
    profiles.length > 0 ? "home" : "setup",
  );
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);

  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [timeUp, setTimeUp] = useState(false);

  // NEW: Store Parent-Approved Suggestions per profile
  const [approvedSuggestions, setApprovedSuggestions] = useState(() =>
    readStorage("kidtube_approved_suggestions", {}),
  );

  // SESSION MANAGEMENT: Start a session when entering kid mode
  useEffect(() => {
    const isKidMode =
      screen === "home" || screen === "subcategory" || screen === "video";

    if (isKidMode && !currentSessionStart && !timeUp) {
      setCurrentSessionStart(Date.now());
    } else if (!isKidMode || timeUp) {
      // End session if leaving kid mode or time is up
      if (currentSessionStart) {
        const durationMinutes = Math.round(
          (Date.now() - currentSessionStart) / 60000,
        );
        if (durationMinutes > 0) {
          const newSession = {
            id: Date.now().toString(),
            profileId: activeProfile?.id,
            date: new Date().toLocaleDateString(),
            startTime: new Date(currentSessionStart).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            durationMinutes,
          };
          const updatedSessions = [...sessions, newSession];
          setSessions(updatedSessions);
          saveStorage("kidtube_sessions", updatedSessions);
        }
        setCurrentSessionStart(null);
      }
    }
  }, [screen, timeUp, currentSessionStart, activeProfile, sessions]);

  // TIMER LOGIC
  useEffect(() => {
    const timerShouldRun =
      screen === "home" || screen === "subcategory" || screen === "video";
    if (!timerShouldRun || timeUp) return undefined;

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
    setSelectedSubcategories([]);
    setScreen("subcategory");
  }

  function selectSubcategory(subcategoriesArray) {
    setSelectedSubcategories(subcategoriesArray);
    setScreen("video");
  }

  function returnToHome() {
    setSelectedCategory(null);
    setSelectedSubcategories([]);
    setScreen("home");
  }

  function returnToSubcategory() {
    setSelectedSubcategories([]);
    setScreen("subcategory");
  }

  function completeVideo() {
    if (!activeProfile || !selectedCategory || !selectedSubcategories.length) {
      returnToHome();
      return;
    }

    const completedVideo = {
      id: `${Date.now()}-${Math.random()}`,
      profileId: activeProfile.id,
      categoryId: selectedCategory.id,
      categoryName: selectedCategory.name,
      subcategory: selectedSubcategories.join(", "),
      icon: selectedCategory.icon,
      completedAt: new Date().toISOString(),
      date: new Date().toLocaleDateString(), // added for easier filtering
    };

    const updatedHistory = [...history, completedVideo];
    setHistory(updatedHistory);
    saveStorage("kidtube_history", updatedHistory);
    returnToSubcategory();
  }

  // Dashboard returning to Home
  function closeDashboard() {
    // Reset timer for a fresh session if desired, or keep remaining time.
    // For now, let's keep remaining time. If they want more, they add it via dashboard.
    if (timeUp) {
      setSecondsLeft(timerMinutes * 60);
      setTimeUp(false);
    }
    setScreen("home");
  }

  if (timeUp) {
    return (
      <>
        <TimeUpScreen onUnlock={() => setParentGateOpen(true)} />
        {parentGateOpen && (
          <PinModal
            title="Parent Unlock"
            onCancel={closeParentGate}
            onSuccess={unlockParentDashboard}
          />
        )}
      </>
    );
  }

  return (
    <>
      {screen === "setup" && <SetupScreen onComplete={finishSetup} />}

      {screen === "home" && activeProfile && (
        <KidHome
          profile={activeProfile}
          secondsLeft={secondsLeft}
          onParent={openParentGate}
          onCategorySelect={selectCategory}
          // Pass approved suggestions for this specific profile
          approvedSuggestions={approvedSuggestions[activeProfile.id] || []}
          onDirectSubcategorySelect={(catId, subName) => {
            // Helper for directly playing a suggested subcategory
            const targetCat = CATEGORIES.find((c) => c.id === catId);
            setSelectedCategory(targetCat);
            setSelectedSubcategories([subName]);
            setScreen("video");
          }}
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
        selectedSubcategories.length > 0 && (
          <VideoScreen
            category={selectedCategory}
            subcategories={selectedSubcategories}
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
          sessions={sessions} // Pass sessions to dashboard
          history={history}
          sessions={sessions}
          approvedSuggestions={approvedSuggestions}
          onApproveSuggestion={(profileId, suggestion) => {
            const currentObj = { ...approvedSuggestions };
            const currentList = currentObj[profileId] || [];
            // Prevent duplicates
            if (!currentList.find((s) => s.sub === suggestion.sub)) {
              currentObj[profileId] = [...currentList, suggestion];
              setApprovedSuggestions(currentObj);
              saveStorage("kidtube_approved_suggestions", currentObj);
            }
          }}
          onRemoveSuggestion={(profileId, subName) => {
            const currentObj = { ...approvedSuggestions };
            if (currentObj[profileId]) {
              currentObj[profileId] = currentObj[profileId].filter(
                (s) => s.sub !== subName,
              );
              setApprovedSuggestions(currentObj);
              saveStorage("kidtube_approved_suggestions", currentObj);
            }
          }}
          timerMinutes={timerMinutes}
          onClose={closeDashboard}
          onTimerChange={(m) => {
            setTimerMinutes(m);
            saveStorage("kidtube_timer_minutes", m);
          }}
          onAddFiveMinutes={() => {
            setSecondsLeft((prev) => prev + 300);
            setTimeUp(false);
          }}
          onChangeProfile={setActiveProfile}
          onAddProfile={(p) => {
            const updated = [...profiles, p];
            setProfiles(updated);
            saveStorage("kidtube_profiles", updated);
            setActiveProfile(p);
          }}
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
