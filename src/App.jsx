import { useState } from "react";
import "./App.css";

import WelcomeScreen from "./components/WelcomeScreen";
import DifficultySelector from "./components/DifficultySelector";
import QuizScreen from "./components/QuizScreen";
import ResultsScreen from "./components/ResultsScreen";
import StatisticsDashboard from "./components/StatisticsDashboard";

const STORAGE_KEY = "bibleQuizStats";

const createDefaultStats = () => ({
  completedQuizzes: 0,
  totalCorrect: 0,
  totalQuestions: 0,
  recentAttempts: [],
  difficultyRecords: {
    easy: { attempts: 0, bestScore: 0, bestTotal: 0 },
    medium: { attempts: 0, bestScore: 0, bestTotal: 0 },
    hard: { attempts: 0, bestScore: 0, bestTotal: 0 },
  },
});

const getSavedStats = () => {
  try {
    const savedStats = localStorage.getItem(STORAGE_KEY);

    if (!savedStats) return createDefaultStats();

    const parsedStats = JSON.parse(savedStats);
    const defaults = createDefaultStats();

    return {
      ...defaults,
      ...parsedStats,
      recentAttempts: parsedStats.recentAttempts ?? [],
      difficultyRecords: {
        ...defaults.difficultyRecords,
        ...parsedStats.difficultyRecords,
      },
    };
  } catch {
    return createDefaultStats();
  }
};

function App() {
  const [currentScreen, setCurrentScreen] = useState("welcome");
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [finalScore, setFinalScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answerHistory, setAnswerHistory] = useState([]);

  const [stats, setStats] = useState(getSavedStats);

  const [personalBestUpdate, setPersonalBestUpdate] = useState({
    isNewBest: false,
    previousBestScore: 0,
    previousBestTotal: 0,
  });

  const handleDifficultySelect = (difficulty) => {
    setSelectedDifficulty(difficulty);
    setCurrentScreen("quiz");
  };

  const handleQuizFinish = (score, total, history) => {
    setFinalScore(score);
    setTotalQuestions(total);
    setAnswerHistory(history);

    const previousRecord = stats.difficultyRecords[selectedDifficulty];

    const isNewBest =
      previousRecord.attempts === 0 || score > previousRecord.bestScore;

    setPersonalBestUpdate({
      isNewBest,
      previousBestScore: previousRecord.bestScore,
      previousBestTotal: previousRecord.bestTotal,
    });

    const newAttempt = {
      id: `${Date.now()}`,
      difficulty: selectedDifficulty,
      score,
      total,
      percentage: Math.round((score / total) * 100),
      date: new Date().toISOString(),
    };

    const updatedStats = {
      ...stats,
      completedQuizzes: stats.completedQuizzes + 1,
      totalCorrect: stats.totalCorrect + score,
      totalQuestions: stats.totalQuestions + total,
      recentAttempts: [newAttempt, ...(stats.recentAttempts || [])].slice(0, 5),
      difficultyRecords: {
        ...stats.difficultyRecords,
      },
    };

    updatedStats.difficultyRecords[selectedDifficulty] = {
      attempts: previousRecord.attempts + 1,
      bestScore: isNewBest ? score : previousRecord.bestScore,
      bestTotal: isNewBest ? total : previousRecord.bestTotal,
    };

    setStats(updatedStats);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStats));
    } catch (error) {
      console.error("Unable to save quiz statistics:", error);
    }

    setCurrentScreen("results");
  };

  const handleRestart = () => {
    setCurrentScreen("difficulty");
  };

  const handleHome = () => {
    setCurrentScreen("welcome");
    setSelectedDifficulty(null);
  };

  return (
    <>
      {currentScreen === "welcome" && (
        <WelcomeScreen
          onStartQuiz={() => setCurrentScreen("difficulty")}
          onViewStatistics={() => setCurrentScreen("statistics")}
        />
      )}

      {currentScreen === "difficulty" && (
        <DifficultySelector
          onSelectDifficulty={handleDifficultySelect}
          onBack={() => setCurrentScreen("welcome")}
          stats={stats}
        />
      )}

      {currentScreen === "quiz" && (
        <QuizScreen
          difficulty={selectedDifficulty}
          onFinish={handleQuizFinish}
          onExit={() => setCurrentScreen("difficulty")}
        />
      )}

      {currentScreen === "results" && (
        <ResultsScreen
          score={finalScore}
          total={totalQuestions}
          answerHistory={answerHistory}
          difficulty={selectedDifficulty}
          stats={stats}
          personalBestUpdate={personalBestUpdate}
          onRestart={handleRestart}
          onHome={handleHome}
        />
      )}

      {currentScreen === "statistics" && (
        <StatisticsDashboard
          stats={stats}
          onBack={() => setCurrentScreen("welcome")}
        />
      )}
    </>
  );
}

export default App;
