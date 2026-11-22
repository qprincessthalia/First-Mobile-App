// React tools for shared data and side effects
import { createContext, useContext, useEffect, useState } from 'react';
// Phone storage that survives app restarts
import AsyncStorage from '@react-native-async-storage/async-storage';

// We need to know who is logged in so each student gets their own data
import { useAuth } from './AuthContext';

// New users start with no subjects
const DEFAULT_SUBJECTS = [];

// Create the context (null = no provider above)
const TasksContext = createContext(null);

// Component that holds all tasks and subjects and shares them with the app
export function TasksProvider({ children }) {
  const { user } = useAuth(); // current logged-in user (or null)
  // Storage key is unique per student, e.g. "data:2024-0001"; null when logged out
  const storageKey = user ? `data:${user.studentNumber}` : null;

  const [tasks, setTasks] = useState([]); // list of task objects
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS); // list of subject names
  const [loadedKey, setLoadedKey] = useState(null); // which key's data has finished loading

  // Load saved data whenever the user changes (login/logout/switch account)
  useEffect(() => {
    let active = true; // protects against stale updates

    // Clear previous user's data right away
    setTasks([]);
    setSubjects(DEFAULT_SUBJECTS);
    setLoadedKey(null);

    // No user logged in = nothing to load
    if (!storageKey) {
      return undefined;
    }

    AsyncStorage.getItem(storageKey) // read this user's saved JSON string
      .then((raw) => {
        if (!active) {
          return; // user changed while loading, ignore this result
        }
        const saved = raw ? JSON.parse(raw) : null; // turn the string back into an object
        setTasks(saved?.tasks ?? []); // use saved tasks or empty list
        setSubjects(saved?.subjects ?? DEFAULT_SUBJECTS); // use saved subjects or empty list
      })
      .catch(() => {}) // ignore errors, start empty
      .finally(() => {
        if (active) {
          setLoadedKey(storageKey); // mark this user's data as loaded
        }
      });

    // Cleanup when storageKey changes or component unmounts
    return () => {
      active = false;
    };
  }, [storageKey]); // re-run when the key changes

  // Save data whenever tasks or subjects change
  useEffect(() => {
    // Don't save until loading finished, otherwise we'd overwrite real data with empty lists
    if (!storageKey || loadedKey !== storageKey) {
      return;
    }
    // Convert to a JSON string and store it
    AsyncStorage.setItem(storageKey, JSON.stringify({ tasks, subjects })).catch(() => {});
  }, [tasks, subjects, storageKey, loadedKey]);

  // Add a new task
  const addTask = (task) => {
    const newTask = {
      ...task, // fields from the form
      id: Date.now().toString(), // unique id from the current time
      status: 'Pending', // new tasks start as pending
      createdAt: new Date().toISOString(), // timestamp of creation
    };
    setTasks((current) => [...current, newTask]); // append to the list
  };

  // Change fields of one task by id
  const updateTask = (id, changes) => {
    setTasks((current) =>
      // for the matching task merge in the changes; leave others untouched
      current.map((task) => (task.id === id ? { ...task, ...changes } : task))
    );
  };

  // Remove a task by id
  const deleteTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id)); // keep everything except that id
  };

  // Update many statuses at once; statusById looks like { id1: 'Completed', id2: 'Pending' }
  const setStatuses = (statusById) => {
    setTasks((current) =>
      current.map((task) =>
        // if this task has a new status, apply it; otherwise keep the task as is
        statusById[task.id] ? { ...task, status: statusById[task.id] } : task
      )
    );
  };

  // Add a subject; returns the name used (or null if empty)
  const addSubject = (name) => {
    const clean = name.trim(); // remove extra spaces
    if (!clean) {
      return null; // nothing typed
    }
    // look for an existing subject with the same name ignoring upper/lowercase
    const existing = subjects.find((subject) => subject.toLowerCase() === clean.toLowerCase());
    if (existing) {
      return existing; // reuse it instead of adding a duplicate
    }
    setSubjects((current) => [...current, clean]); // add the new subject
    return clean;
  };

  // Rename a subject and update all tasks that use it
  const renameSubject = (oldName, newName) => {
    const clean = newName.trim(); // remove extra spaces
    if (!clean) {
      return { ok: false, error: 'Please type a subject name.' };
    }

    // another subject (not this one) already has that name?
    const duplicate = subjects.some(
      (subject) => subject !== oldName && subject.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'You already have a subject with that name.' };
    }

    // replace the name in the subjects list
    setSubjects((current) => current.map((subject) => (subject === oldName ? clean : subject)));
    // replace the name inside every task that used the old one
    setTasks((current) =>
      current.map((task) => (task.subject === oldName ? { ...task, subject: clean } : task))
    );
    return { ok: true };
  };

  // Remove a subject from the list (tasks keep their subject text)
  const removeSubject = (name) => {
    setSubjects((current) => current.filter((subject) => subject !== name));
  };

  return (
    // Share data and functions with all child components
    <TasksContext.Provider
      value={{
        tasks,
        subjects,
        addTask,
        updateTask,
        deleteTask,
        setStatuses,
        addSubject,
        renameSubject,
        removeSubject,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

// Hook screens use to access tasks and subjects
export function useTasks() {
  const context = useContext(TasksContext); // read the provider's value
  if (!context) {
    // used outside the provider, so tell the developer
    throw new Error('useTasks must be used inside <TasksProvider>');
  }
  return context;
}
