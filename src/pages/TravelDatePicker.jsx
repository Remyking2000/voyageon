import { LiquidButton } from "../LiquidButton.jsx";
import { useState } from "react";

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, "0")).join("-");
}

function readableDay(key) {
  return dayFormat.format(new Date(key + "T12:00:00"));
}

function PeriodControls({ unit, previous, next, lockPrevious, children }) {
  return <div className="date-period">
    <LiquidButton type="button" aria-label={"Previous " + unit} onClick={previous} disabled={lockPrevious}>‹</LiquidButton>
    <div aria-live="polite">{children}</div>
    <LiquidButton type="button" aria-label={"Next " + unit} onClick={next}>›</LiquidButton>
  </div>;
}

function CalendarMonth({ month, today, start, end, onPick, following = false }) {
  const firstWeekday = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return <div className={"calendar-grid" + (following ? " calendar-following" : "")} role="group" aria-label={monthFormat.format(month)}>
    {weekdays.map(day => <span className="calendar-weekday" key={day} aria-hidden="true">{day}</span>)}
    {Array.from({ length: days }, (_, i) => {
      const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
      const key = dateKey(date);
      const selected = key === start || key === end;
      return <LiquidButton type="button" className="calendar-day" key={key} disabled={key < today}
        style={i === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
        aria-label={readableDay(key)} aria-pressed={selected}
        data-between={Boolean(end && key > start && key < end)}
        onClick={() => onPick(key)}>{i + 1}</LiquidButton>;
    })}
  </div>;
}

export function ExactDates({ start, end, onChange }) {
  const today = new Date();
  const [month, setMonth] = useState(() => start ? new Date(start + "T12:00:00") : today);
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const second = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  const shift = amount => setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));
  function pick(day) {
    if (!start || end || day < start) onChange({ start: day, end: "" });
    else onChange({ end: day });
  }
  return <div className="travel-dates">
    <p className="date-instructions">{start && !end ? "Choose your departure date." : "Choose your arrival and departure dates."}</p>
    <PeriodControls unit="month" previous={() => shift(-1)} next={() => shift(1)}
      lockPrevious={dateKey(first).slice(0, 7) <= dateKey(today).slice(0, 7)}>
      <span>{monthFormat.format(first)}</span><span className="calendar-following">{monthFormat.format(second)}</span>
    </PeriodControls>
    <div className="calendar-months">
      <CalendarMonth month={first} today={dateKey(today)} start={start} end={end} onPick={pick} />
      <CalendarMonth month={second} today={dateKey(today)} start={start} end={end} onPick={pick} following />
    </div>
    <div className="date-summary" aria-live="polite">
      <span>Arrival <strong>{start ? readableDay(start) : "—"}</strong></span>
      <span>Departure <strong>{end ? readableDay(end) : "—"}</strong></span>
    </div>
  </div>;
}

export function ApproximateDates({ months, flexibleYear, onChange }) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const [year, setYear] = useState(() => flexibleYear || Number(months[0]?.slice(0, 4)) || currentYear);
  const firstMonth = year === currentYear ? today.getMonth() : 0;
  const monthLabels = months.map(key => monthFormat.format(new Date(key + "-01T12:00:00")));
  return <div className="travel-dates">
    <p className="date-instructions">Choose as many months as you like.</p>
    <PeriodControls unit="year" previous={() => setYear(year - 1)} next={() => setYear(year + 1)} lockPrevious={year <= currentYear}>
      <span>{year}</span>
    </PeriodControls>
    <div className="rough-months">
      <LiquidButton type="button" className="any-month" aria-label={"Any month in " + year} aria-pressed={flexibleYear === year}
        onClick={() => onChange({ months: [], flexibleYear: flexibleYear === year ? null : year })}>Any month</LiquidButton>
      {Array.from({ length: 12 - firstMonth }, (_, i) => {
        const date = new Date(year, firstMonth + i, 1);
        const key = dateKey(date).slice(0, 7);
        const selected = months.includes(key);
        return <LiquidButton type="button" aria-pressed={selected} key={key}
          onClick={() => onChange({ months: selected ? months.filter(month => month !== key) : [...months, key].sort(), flexibleYear: null })}>
          {monthFormat.format(date)}
        </LiquidButton>;
      })}
    </div>
    <p className="date-instructions" aria-live="polite">{flexibleYear ? "Any month in " + flexibleYear : monthLabels.join(", ")}</p>
  </div>;
}
