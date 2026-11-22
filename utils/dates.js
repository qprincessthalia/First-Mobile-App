// Turns a saved date string into text like "September 30, 2026".
export function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-US', { // convert text to a Date, then format it in US English
    month: 'long', // full month name
    day: 'numeric', // day number without leading zero
    year: 'numeric', // four-digit year
  });
}

// A task is overdue when it is not completed and its deadline has passed.
export function isOverdue(task) {
  // status must not be Completed AND the deadline date must be earlier than right now
  return task.status !== 'Completed' && new Date(task.deadline) < new Date();
}
