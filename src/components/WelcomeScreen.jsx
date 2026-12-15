const WelcomeScreen = ({ onStartQuiz, onViewStatistics }) => {
  return (
    <main className="welcome-screen">
      <div className="welcome-content">
        <div className="welcome-icon">✝</div>

        <p className="welcome-label">GROW IN THE WORD</p>

        <h1>
          How well do you
          <span> know the Bible?</span>
        </h1>

        <p className="welcome-description">
          Challenge your knowledge of Scripture, explore biblical stories, and
          discover how much you really know about God's Word.
        </p>

        <div className="welcome-stats">
          <div>
            <strong>100</strong>
            <span>Questions</span>
          </div>

          <div>
            <strong>3</strong>
            <span>Difficulty Levels</span>
          </div>

          <div>
            <strong>4</strong>
            <span>Answer Options</span>
          </div>
        </div>

        <button className="start-button" onClick={onStartQuiz}>
          Choose Your Difficulty
          <span>→</span>
        </button>

        <button className="statistics-button" onClick={onViewStatistics}>
          View Statistics
          <span>↗</span>
        </button>

        <p className="welcome-footer">
          Test your knowledge. Strengthen your faith.
        </p>
      </div>
    </main>
  );
};

export default WelcomeScreen;
