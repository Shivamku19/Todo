import { useState } from "react";
import Todoitem from "./todoitem";
import { useTodo } from "../store/todo-context";

const Todoitems = ({
  todoitems: propItems,
  ondeleteclk,
  ontoggleclk,
  onupdateclk,
  sortBy = 'default',
  canReorder = true,
  selectedTag = null,
  onSelectTag,
  selectedCategory = null,
  onSelectCategory,
  isSelectionMode = false,
  selectedIds = [],
  onToggleSelect,
  searchQuery = '',
}) => {
  const context = useTodo();
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const items = propItems !== undefined ? propItems : context.todoItems;
  const handleDelete = ondeleteclk || context.softDeleteItem || context.deleteItem;
  const handleToggle = ontoggleclk || context.toggleItem;
  const handleUpdate = onupdateclk || context.updateItem;
  const allowReorder = canReorder && (sortBy === 'manual' || sortBy === 'default');

  const handleDragStart = (id) => {
    if (!allowReorder) return;
    setDraggedId(id);
  };

  const handleDragOver = (e, id) => {
    if (!allowReorder || !draggedId || draggedId === id) return;
    e.preventDefault();
    setDragOverId(id);
  };

  const handleDrop = (targetId) => {
    if (!allowReorder || !draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    if (context.reorderItems) {
      context.reorderItems(draggedId, targetId);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="items-container" role="list">
      {items.map((item, index) => {
        const itemId = item.id || item.name;
        return (
          <Todoitem
            key={item.id || `${item.name}-${index}`}
            item={item}
            tododate={item.dueDate || item.duedate || ''}
            todoname={item.name}
            ondeleteclk={handleDelete}
            ontoggleclk={handleToggle}
            onupdateclk={handleUpdate}
            canMoveUp={allowReorder && index > 0}
            canMoveDown={allowReorder && index < items.length - 1}
            allowDrag={allowReorder && items.length > 1}
            isDragging={draggedId === itemId}
            isDragOver={dragOverId === itemId}
            onDragStart={() => handleDragStart(itemId)}
            onDragOver={(e) => handleDragOver(e, itemId)}
            onDragLeave={() => setDragOverId((prev) => (prev === itemId ? null : prev))}
            onDrop={() => handleDrop(itemId)}
            onDragEnd={handleDragEnd}
            selectedTag={selectedTag}
            onSelectTag={onSelectTag}
            selectedCategory={selectedCategory}
            onSelectCategory={onSelectCategory}
            isSelectionMode={isSelectionMode}
            isSelected={selectedIds.includes(itemId)}
            onToggleSelect={() => onToggleSelect && onToggleSelect(itemId)}
            searchQuery={searchQuery}
          />
        );
      })}
    </div>
  );
};

export default Todoitems;
