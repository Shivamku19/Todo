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
            <div className="mb-3">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-1">
                <label className="small fw-medium text-secondary mb-0">When is it due?</label>
                <div className="d-flex align-items-center gap-1 flex-wrap">
                  <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2 rounded-pill" onClick={() => setQuickDueDate(0)}>
                    Today
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2 rounded-pill" onClick={() => setQuickDueDate(1)}>
                    Tomorrow
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2 rounded-pill" onClick={() => setQuickDueDate(7)}>
                    Next week
                  </button>
                </div>
              </div>
              <div className="row g-2">
                <div className="col-7 col-sm-6">
                  <input
                    type="date"
                    className="inputdate form-control form-control-sm"
                    ref={duedateelement}
                    title="Due date"
                    aria-label="Due date"
                  />
                </div>
                <div className="col-5 col-sm-6">
                  <input
                    type="time"
                    className="form-control form-control-sm"
                    ref={duetimeelement}
                    title="Optional time"
                    aria-label="Due time"
                  />
                </div>
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-12 col-sm-4">
                <label className="small fw-medium text-secondary mb-1 d-block">How important?</label>
                <select
                  className="form-select form-select-sm"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  aria-label="Importance"
                >
                  <option value={PRIORITY_LEVELS.LOW}>Low</option>
                  <option value={PRIORITY_LEVELS.MEDIUM}>Normal</option>
                  <option value={PRIORITY_LEVELS.HIGH}>Important</option>
                  <option value={PRIORITY_LEVELS.URGENT}>Urgent</option>
                </select>
              </div>
              <div className="col-6 col-sm-4">
                <label className="small fw-medium text-secondary mb-1 d-block">Group</label>
                <select
                  className="form-select form-select-sm"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Group"
                >
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-sm-4">
                <label className="small fw-medium text-secondary mb-1 d-block">Repeat</label>
                <select
                  className="form-select form-select-sm"
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value)}
                  aria-label="Repeat frequency"
                >
                  <option value={RECURRENCE_OPTIONS.NONE}>Does not repeat</option>
                  <option value={RECURRENCE_OPTIONS.DAILY}>Every day</option>
                  <option value={RECURRENCE_OPTIONS.WEEKLY}>Every week</option>
                  <option value={RECURRENCE_OPTIONS.MONTHLY}>Every month</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="small fw-medium text-secondary mb-1 d-block">Notes (optional)</label>
              <textarea
                className="form-control form-control-sm"
                rows="2"
                placeholder="Write any extra details or reminders..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="small fw-medium text-secondary mb-1 d-block">Labels (optional)</label>
              <div className="input-group input-group-sm" style={{ maxWidth: "280px" }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. home, bills, phone call"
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
              {tags.length > 0 && (
                <div className="mt-2 d-flex align-items-center gap-1 flex-wrap">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="badge bg-secondary-subtle text-secondary border d-inline-flex align-items-center gap-1"
                    >
                      {t}
                      <button
                        type="button"
                        className="btn-close"
                        style={{ fontSize: "0.55rem" }}
                        onClick={() => handleRemoveTag(t)}
                        aria-label={`Remove label ${t}`}
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default Item1;
