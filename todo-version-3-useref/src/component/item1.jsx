import { useRef, useEffect, useState } from "react";
import { RiAddLine, RiArrowDownSLine, RiArrowUpSLine } from "react-icons/ri";
import { useTodo } from "../store/todo-context";
import { PRIORITY_LEVELS, DEFAULT_CATEGORIES, RECURRENCE_OPTIONS } from "../models/todo";
import { addDaysToLocalDate } from "../utils/dateUtils";

function Item1({ onnewitem }) {
  const context = useTodo();
  const todonameelement = useRef();
  const duedateelement = useRef();
  const duetimeelement = useRef();
  const [showOptions, setShowOptions] = useState(false);
  const [priority, setPriority] = useState(PRIORITY_LEVELS.MEDIUM);
  const [category, setCategory] = useState("General");
  const [recurrence, setRecurrence] = useState(RECURRENCE_OPTIONS.NONE);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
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
    const duedate = duedateelement.current ? duedateelement.current.value : "";
    const duetime = duetimeelement.current ? duetimeelement.current.value : "";

    if (!todoname) return;

    todonameelement.current.value = "";
    if (duedateelement.current) duedateelement.current.value = "";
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
    setShowOptions(false);
  };

  const hasCustomOptions =
    priority !== PRIORITY_LEVELS.MEDIUM ||
    category !== "General" ||
    recurrence !== RECURRENCE_OPTIONS.NONE ||
    tags.length > 0 ||
    Boolean(description.trim());

  return (
    <div className="container-fluid px-0 mb-3">
      <form onSubmit={handlebuttonclk} className="task-input-form p-2 p-sm-3 rounded-3 border bg-body">
        <div className="d-flex gap-2 align-items-center flex-wrap flex-sm-nowrap">
          <input
            type="text"
            className="todo form-control border-0 bg-transparent shadow-none flex-grow-1 fs-6 px-2"
            placeholder="What do you need to do?"
            ref={todonameelement}
            aria-label="New task title"
          />
          <div className="d-flex align-items-center gap-2 ms-auto">
            <button
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center gap-1 rounded-pill px-3 py-2 ${
                showOptions || hasCustomOptions ? "btn-outline-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setShowOptions((prev) => !prev)}
              title="Add due date, importance, group, or notes"
              aria-label="Add extra details"
              aria-expanded={showOptions}
            >
              {showOptions ? <RiArrowUpSLine size={16} /> : <RiArrowDownSLine size={16} />}
              <span>{showOptions ? "Less" : "Details"}</span>
            </button>
            <button
              type="submit"
              className="btn btn-primary d-inline-flex align-items-center gap-1 px-3 py-2 rounded-3 fw-semibold"
              title="Add Task"
            >
              <RiAddLine size={18} />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {showOptions && (
          <div className="mt-3 pt-3 border-top px-1">
            <div className="mb-2">
              <input
                type="date"
                className="inputdate form-control form-control-sm"
                ref={duedateelement}
                title="Due date"
                aria-label="Due date"
              />
            </div>
            <div className="row g-2 align-items-center">
              <div className="col-6 col-md-3">
                <input
                  type="time"
                  className="form-control form-control-sm"
                  ref={duetimeelement}
                  title="Due time (optional)"
                  aria-label="Due time"
                />
              </div>
              <div className="col-6 col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  title="Priority"
                  aria-label="Priority"
                >
                  {Object.entries(PRIORITY_LEVELS).map(([key, val]) => (
                    <option key={val} value={val}>
                      {key.charAt(0) + key.slice(1).toLowerCase()} Priority
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  title="Category"
                  aria-label="Category"
                >
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-md-3">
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

            <div className="mt-2 d-flex align-items-center justify-content-between gap-2 flex-wrap">
              <div className="d-flex align-items-center gap-1 flex-wrap">
                <span className="small text-muted me-1">Due:</span>
                <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => setQuickDueDate(0)}>
                  Today
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => setQuickDueDate(1)}>
                  Tomorrow
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => setQuickDueDate(7)}>
                  Next week
                </button>
              </div>

              <div className="input-group input-group-sm" style={{ maxWidth: "240px" }}>
                <span className="input-group-text">#</span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add tag..."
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
            </div>

            {tags.length > 0 && (
              <div className="mt-2 d-flex align-items-center gap-1 flex-wrap">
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
              </div>
            )}

            <div className="mt-2">
              <textarea
                className="form-control form-control-sm"
                rows="2"
                placeholder="Notes or details (optional)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default Item1;
