const difficulties = [
  {
    id: "easy",
    name: "Easy",
    description:
      "Perfect for warming up and testing your basic Bible knowledge.",
    questions: 10,
    time: "30 seconds",
    icon: "🌱",
  },
  {
    id: "medium",
    name: "Medium",
    description:
      "A little more challenging. Let's see how well you know Scripture.",
    questions: 15,
    time: "25 seconds",
    icon: "📖",
  },
  {
    id: "hard",
    name: "Hard",
    description: "For serious Bible enthusiasts. Are you up for the challenge?",
    questions: 20,
    time: "20 seconds",
    icon: "🔥",
  },
];

const DifficultySelector = ({ onSelectDifficulty, onBack, stats }) => {
  const averagePerformance =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

  const recentAttempts = stats.recentAttempts || [];

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  return (
    <main className="difficulty-screen">
      <div className="difficulty-content">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>

        <p className="difficulty-label">CHOOSE YOUR CHALLENGE</p>

        <h1>Select Your Difficulty</h1>

        <p className="difficulty-description">
          Choose a level that matches your knowledge of the Bible. Each level
          comes with its own challenge.
        </p>

        <section className="stats-overview">
          <div className="stats-overview-header">
            <h2>Your Performance</h2>
            <span>PERSONAL RECORDS</span>
          </div>

          <div className="stats-overview-grid">
            <div className="stats-overview-item">
              <strong>{stats.completedQuizzes}</strong>
              <span>Quizzes Completed</span>
            </div>

            <div className="stats-overview-item">
              <strong>{averagePerformance}%</strong>
              <span>Average Accuracy</span>
            </div>

            <div className="stats-overview-item">
              <strong>{stats.totalCorrect}</strong>
              <span>Correct Answers</span>
            </div>
          </div>
        </section>

        <section className="recent-activity">
          <div className="recent-activity-header">
            <h2>Recent Activity</h2>
            <span>LAST 5 QUIZZES</span>
          </div>

          {recentAttempts.length === 0 ? (
            <div className="empty-activity">
              <span>📚</span>
              <p>No quiz history yet.</p>
              <small>Complete your first quiz to see your activity here.</small>
            </div>
          ) : (
            <div className="activity-list">
              {recentAttempts.map((attempt) => (
                <article className="activity-item" key={attempt.id}>
                  <div className="activity-info">
                    <strong>
                      {attempt.difficulty.charAt(0).toUpperCase() +
                        attempt.difficulty.slice(1)}{" "}
                      Quiz
                    </strong>

                    <span>{formatDate(attempt.date)}</span>
                  </div>

                  <div className="activity-result">
                    <strong>
                      {attempt.score}/{attempt.total}
                    </strong>

                    <span>{attempt.percentage}%</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="difficulty-options">
          {difficulties.map((level) => {
            const record = stats.difficultyRecords[level.id];

            const bestPercentage =
              record.bestTotal > 0
                ? Math.round((record.bestScore / record.bestTotal) * 100)
                : 0;

            return (
              <button
                key={level.id}
                className="difficulty-card"
                onClick={() => onSelectDifficulty(level.id)}
              >
                <span className="difficulty-icon">{level.icon}</span>

                <h2>{level.name}</h2>

                <p>{level.description}</p>

                <div className="difficulty-details">
                  <span>{level.questions} Questions</span>
                  <span>{level.time} per question</span>
                </div>

                <div className="difficulty-record">
                  <span>Attempts: {record.attempts}</span>

                  <span>
                    Best: {record.bestScore}/{record.bestTotal} (
                    {bestPercentage}%)
                  </span>
                </div>

                <span className="difficulty-arrow">→</span>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
};

export default DifficultySelector;
