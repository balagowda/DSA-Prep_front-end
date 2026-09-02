import ContentHeader from './ContentHeader';
import StatsStrip from './StatsStrip';
import ProgressSummary from './ProgressSummary';
import RemindersFilter from './RemindersFilter';
import TableTools from './TableTools';
import ProblemTable from './ProblemTable';
import RemindersTable from './RemindersTable';

export default function ProblemPanel({
  selectedTopic,
  topics,
  visibleProblems,
  onRenameTopic,
  onDeleteTopic,
  onAddProblem,
  onToggleSolved,
  onEdit,
  activeReminderFilter,
  onSelectReminderFilter,
  searchMode,
  onSearchModeChange,
  searchQuery,
  onSearchQueryChange,
  sortColumn,
  sortDirection,
  onSort,
  multiTopicCount,
  theme,
  onToggleTheme,
  onGoHome,
  user,
  onNavigate,
  onSignOut
}) {
  const isReminders = selectedTopic === 'Reminders';
  const isAllProblems = selectedTopic === 'All Problems';

  // Compute solved and unsolved for the progress bar
  const solvedCount = visibleProblems.filter((p) => p.solved).length;
  const unsolvedCount = visibleProblems.length - solvedCount;

  return (
    <main className="problem-panel">
      <ContentHeader 
        selectedTopic={selectedTopic}
        isSystemTopic={isAllProblems}
        onRenameTopic={onRenameTopic}
        onDeleteTopic={onDeleteTopic}
        onAddProblem={onAddProblem}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onGoHome={onGoHome}
        user={user}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />

      {isReminders ? (
        <RemindersFilter 
          activeFilter={activeReminderFilter}
          onSelectFilter={onSelectReminderFilter}
        />
      ) : (
        <ProgressSummary 
          solvedCount={solvedCount}
          unsolvedCount={unsolvedCount}
        />
      )}

      <StatsStrip 
        selectedTopic={selectedTopic}
        topicsCount={topics.length}
        multiTopicCount={multiTopicCount}
        visibleProblemsCount={visibleProblems.length}
      />

      {!isReminders && (
        <TableTools 
          searchMode={searchMode}
          onSearchModeChange={onSearchModeChange}
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
        />
      )}

      {isReminders ? (
        <RemindersTable 
          problems={visibleProblems}
          topics={topics}
          onToggleSolved={onToggleSolved}
          onEdit={onEdit}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
        />
      ) : (
        <ProblemTable 
          problems={visibleProblems}
          topics={topics}
          onToggleSolved={onToggleSolved}
          onEdit={onEdit}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          searchQuery={searchQuery}
        />
      )}
    </main>
  );
}
