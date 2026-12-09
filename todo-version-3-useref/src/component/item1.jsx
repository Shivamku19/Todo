import { useRef, useEffect, useState } from "react";
import { RiAddCircleFill } from "react-icons/ri";
import { useTodo } from "../store/todo-context";
import { PRIORITY_LEVELS, DEFAULT_CATEGORIES, RECURRENCE_OPTIONS } from "../models/todo";
import { addDaysToLocalDate } from "../utils/dateUtils";

function Item1({ onnewitem }) {
  const context = useTodo();
  const todonameelement = useRef();
  const duedateelement = useRef();
  const duetimeelement = useRef();
  const [priority, setPriority] = useState(PRIORITY_LEVELS.MEDIUM);
  const [category, setCategory] = useState("General");
  const [recurrence, setRecurrence] = useState(RECURRENCE_OPTIONS.NONE);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [showDesc, setShowDesc] = useState(false);
  const [description, setDescription] = useState("");

  useEffect(() => {
    todonameelement.current?.focus();
  }, []);

  const handleAddTag = (e) => {
    if (e) e.preventDefault();
    const clean = tagInput.trim().replace(/^#/, "");
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const setQuickDueDate = (days) => {
    if (duedateelement.current) {
      duedateelement.current.value = addDaysToLocalDate(days);
    }
  };

  const handlebuttonclk = (event) => {
    if (event) event.preventDefault();
    const todoname = todonameelement.current.value.trim();
    const duedate = duedateelement.current.value;
    const duetime = duetimeelement.current ? duetimeelement.current.value : "";

    if (!todoname) return;

    todonameelement.current.value = "";
    duedateelement.current.value = "";
    if (duetimeelement.current) duetimeelement.current.value = "";

    const newItemData = {
      name: todoname,
      dueDate: duedate,
      dueTime: duetime,
      priority,
      category,
      recurrence,
      tags,
      description: description.trim(),
    };

    if (onnewitem) {
      onnewitem(newItemData);
    } else {
      context.addNewItem(newItemData);
    }

    setPriority(PRIORITY_LEVELS.MEDIUM);
    setCategory("General");
    setRecurrence(RECURRENCE_OPTIONS.NONE);
    setTags([]);
    setTagInput("");
    setDescription("");
    setShowDesc(false);
  };

  return (
    <div className="container px-0 mb-3">
      <form onSubmit={handlebuttonclk} className="task-input-form p-3 rounded border bg-light shadow-sm">
        <div className="input-group mb-2">
          <input
            type="text"
            className="todo form-control"
            placeholder="What needs to be done?"
            ref={todonameelement}
          />
          <button
            type="submit"
            className="btn btn-success btns d-flex align-items-center gap-1 px-3"
            title="Add Task"
          >
            <RiAddCircleFill size={20} />
            <span>Add</span>
          </button>
        </div>
        <div className="row g-2 align-items-center">
          <div className="col-md-3 col-7">
            <input
              type="date"
              className="inputdate form-control form-control-sm"
              ref={duedateelement}
              title="Due date"
              aria-label="Due date"
            />
          </div>
          <div className="col-md-3 col-5">
            <input
              type="time"
              className="form-control form-control-sm"
              ref={duetimeelement}
              title="Due time (optional)"
              aria-label="Due time"
            />
          </div>
          <div className="col-md-2 col-4">
            <select
              className="form-select form-select-sm"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              title="Priority"
            >
              {Object.entries(PRIORITY_LEVELS).map(([key, val]) => (
                <option key={val} value={val}>
                  {key.charAt(0) + key.slice(1).toLowerCase()} Priority
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 col-4">
            <select
              className="form-select form-select-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              title="Category"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 col-4">
            <select
              className="form-select form-select-sm"
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value)}
              title="Repeat frequency"
              aria-label="Repeat frequency"
            >
              <option value={RECURRENCE_OPTIONS.NONE}>No Repeat</option>
              <option value={RECURRENCE_OPTIONS.DAILY}>Daily</option>
              <option value={RECURRENCE_OPTIONS.WEEKLY}>Weekly</option>
              <option value={RECURRENCE_OPTIONS.MONTHLY}>Monthly</option>
            </select>
          </div>
        </div>
        <div className="mt-2 d-flex align-items-center gap-1 flex-wrap">
          <span className="small text-muted me-1">Quick due:</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary py-0 px-2"
            onClick={() => setQuickDueDate(0)}
          >
            Today
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary py-0 px-2"
            onClick={() => setQuickDueDate(1)}
          >
            Tomorrow
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary py-0 px-2"
            onClick={() => setQuickDueDate(7)}
          >
            Next week
          </button>
        </div>
        <div className="mt-2 d-flex align-items-center gap-2 flex-wrap">
          <div className="input-group input-group-sm" style={{ maxWidth: "260px" }}>
            <span className="input-group-text">#</span>
            <input
              type="text"
              className="form-control"
              placeholder="Add tag (e.g. bug, urgent)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleAddTag}
              disabled={!tagInput.trim()}
            >
              Add
            </button>
          </div>
          {tags.map((t) => (
            <span
              key={t}
              className="badge bg-secondary-subtle text-secondary border d-inline-flex align-items-center gap-1"
            >
              #{t}
              <button
                type="button"
                className="btn-close"
                style={{ fontSize: "0.55rem" }}
                onClick={() => handleRemoveTag(t)}
                aria-label={`Remove tag ${t}`}
              />
            </span>
          ))}
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-0 ms-auto text-secondary small"
            onClick={() => setShowDesc(!showDesc)}
          >
            {showDesc ? "− Hide Note" : "+ Add Note"}
          </button>
        </div>
        {showDesc && (
          <div className="mt-2">
            <textarea
              className="form-control form-control-sm"
              rows="2"
              placeholder="Add details, notes, or links (optional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        )}
      </form>
    </div>
  );
}

export default Item1;
