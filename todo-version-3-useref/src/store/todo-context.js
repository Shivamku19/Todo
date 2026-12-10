import { createContext, useContext } from 'react';

export const TodoItemsContext = createContext({
  todoItems: [],
  addNewItem: () => {},
  deleteItem: () => {},
  softDeleteItem: () => {},
  restoreFromTrash: () => {},
  emptyTrash: () => {},
  restoreItem: () => {},
  moveItemUp: () => {},
  moveItemDown: () => {},
  reorderItems: () => {},
  toggleItem: () => {},
  setTaskStatus: () => {},
  togglePinItem: () => {},
  duplicateItem: () => {},
  incrementPomodoro: () => {},
  updateItem: () => {},
  clearAll: () => {},
  clearCompleted: () => {},
  toggleAllCompleted: () => {},
  bulkComplete: () => {},
  bulkDelete: () => {},
  bulkUpdatePriority: () => {},
  addSubtask: () => {},
  toggleSubtask: () => {},
  deleteSubtask: () => {},
  importTodos: () => {},
});

export const useTodo = () => {
  const context = useContext(TodoItemsContext);
  if (!context) {
    throw new Error('useTodo must be used within a TodoItemsContextProvider');
  }
  return context;
};
