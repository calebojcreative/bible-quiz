const StatisticsDashboard = ({ stats, onBack }) => {
  const averageAccuracy =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

  const totalIncorrect = stats.totalQuestions - stats.totalCorrect;

  const difficulties = ["easy", "medium", "hard"];

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  return (
    <main className="statistics-screen">
      <div className="statistics-content">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>

        <p className="statistics-label">YOUR PROGRESS</p>

        <h1>Statistics Dashboard</h1>

        <p className="statistics-description">
          Track your Bible knowledge journey and see how your performance
          improves over time.
        </p>

        <section className="statistics-overview">
          <div className="statistics-card">
            <span>Quizzes Completed</span>
            <strong>{stats.completedQuizzes}</strong>
          </div>

          <div className="statistics-card">
            <span>Average Accuracy</span>
            <strong>{averageAccuracy}%</strong>
          </div>

          <div className="statistics-card">
            <span>Correct Answers</span>
            <strong>{stats.totalCorrect}</strong>
          </div>

          <div className="statistics-card">
            <span>Incorrect Answers</span>
            <strong>{totalIncorrect}</strong>
          </div>
        </section>

        <section className="statistics-section">
          <div className="statistics-section-header">
            <h2>Difficulty Performance</h2>
            <span>PERSONAL BESTS</span>
          </div>

          <div className="performance-list">
            {difficulties.map((difficulty) => {
              const record = stats.difficultyRecords[difficulty];

              const percentage =
                record.bestTotal > 0
                  ? Math.round((record.bestScore / record.bestTotal) * 100)
                  : 0;

              return (
                <div className="performance-item" key={difficulty}>
                  <div className="performance-item-header">
                    <strong>
                      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </strong>

                    <span>
                      {record.bestScore}/{record.bestTotal} ({percentage}%)
                    </span>
                  </div>

                  <div className="performance-track">
                    <div
                      className="performance-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{record.attempts} attempts</small>
                </div>
              );
            })}
          </div>
        </section>

        <section className="statistics-section">
          <div className="statistics-section-header">
            <h2>Performance Trend</h2>
            <span>LAST 5 QUIZZES</span>
          </div>

          {stats.recentAttempts.length === 0 ? (
            <div className="statistics-empty">
              <span>📊</span>
              <p>No performance data yet.</p>
              <small>
                Your scores will appear here after completing quizzes.
              </small>
            </div>
          ) : (
            <div className="trend-chart">
              {stats.recentAttempts
                .slice()
                .reverse()
                .map((attempt) => (
                  <div className="trend-item" key={attempt.id}>
                    <div className="trend-bar-container">
                      <strong>{attempt.percentage}%</strong>

                      <div
                        className="trend-bar"
                        style={{
                          height: `${Math.max(attempt.percentage, 3)}%`,
                        }}
                      />
                    </div>

                    <span>
                      {new Intl.DateTimeFormat("en-NG", {
                        day: "numeric",
                        month: "short",
                      }).format(new Date(attempt.date))}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </section>

        <section className="statistics-section">
          <div className="statistics-section-header">
            <h2>Recent Quiz History</h2>
            <span>LAST 5 QUIZZES</span>
          </div>

          {stats.recentAttempts.length === 0 ? (
            <div className="statistics-empty">
              <span>📖</span>
              <p>No quiz history available yet.</p>
              <small>Complete a quiz to start tracking your progress.</small>
            </div>
          ) : (
            <div className="statistics-history">
              {stats.recentAttempts.map((attempt) => (
                <article className="statistics-history-item" key={attempt.id}>
                  <div>
                    <strong>
                      {attempt.difficulty.charAt(0).toUpperCase() +
                        attempt.difficulty.slice(1)}{" "}
                      Quiz
                    </strong>

                    <span>{formatDate(attempt.date)}</span>
                  </div>

                  <div>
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
      </div>
    </main>
  );
};

export default StatisticsDashboard;
