import { LiquidButton, LiquidButtonContent, LiquidLink } from "../LiquidButton.jsx";
import { useEffect, useRef, useState } from "react";
import parsePhoneNumber from "libphonenumber-js/min";
import { destinations } from "../destination-links.js";
import { maxTravellersPerAgeGroup, parties, timings, undecided, validEnquiry } from "../enquiry.js";
import { ApproximateDates, ExactDates } from "./TravelDatePicker.jsx";
import PhoneField from "./PhoneField.jsx";
import "./enquiry.css";

const titles = ["Where would you like to go?", "When would you like to travel?", "Who’s travelling with you?", "What’s your estimated budget?", "How can we reach you?"];
const stages = ["Destination", "Travel dates", "Travellers", "Budget", "Contact"];
const budgetStep = 3;
const budgetIncrement = 500;
const contactStep = stages.length - 1;
const destinationOptions = [...destinations.map(place => place.name), undecided];
const initial = { destination: "", timing: "", start: "", end: "", months: [], flexibleYear: null, party: "", adults: 1, teens: 0, children: 0, budget: "", budgetUndecided: false, first: "", last: "", email: "", phone: "", phoneCountry: "KE" };

function Choices({ options, value, onChange, name }) {
  return <div className={"enquiry-options " + name}>{options.map(option =>
    <label className="liquid-button" key={option}>
      <input type="radio" name={name} required checked={value === option} onChange={() => onChange(option)} />
      <LiquidButtonContent>{option}</LiquidButtonContent>
    </label>
  )}</div>;
}

function CounterControls({ decreaseLabel, increaseLabel, decrease, increase, children }) {
  return (
    <div className="counter-controls">
      <LiquidButton type="button" aria-label={decreaseLabel} disabled={!decrease} onClick={decrease}>−</LiquidButton>
      {children}
      <LiquidButton type="button" aria-label={increaseLabel} disabled={!increase} onClick={increase}>+</LiquidButton>
    </div>
  );
}

function TravellerCounter({ label, ages, value, min = 0, onChange }) {
  return (
    <div className="traveller-counter">
      <div className="traveller-counter-label">
        <span>{label}</span>
        <small>{ages}</small>
      </div>
      <CounterControls decreaseLabel={"Decrease " + label.toLowerCase()} increaseLabel={"Increase " + label.toLowerCase()}
        decrease={value > min ? () => onChange(value - 1) : undefined}
        increase={value < maxTravellersPerAgeGroup ? () => onChange(value + 1) : undefined}>
        <output aria-label={label + " count"}>{value}</output>
      </CounterControls>
    </div>
  );
}

function BudgetCounter({ value, disabled, onChange }) {
  const amount = Number(value);
  function adjust(delta) {
    const next = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(amount)) + delta);
    onChange(next > 0 ? String(next) : "");
  }
  return (
    <div className="traveller-counters">
      <div className="traveller-counter budget-counter">
        <div className="traveller-counter-label">
          <label htmlFor="estimated-budget">Total group budget (USD)</label>
          <small id="budget-increment">Adjust by $500 or enter an amount</small>
        </div>
        <CounterControls decreaseLabel="Decrease budget by 500 USD" increaseLabel="Increase budget by 500 USD"
          decrease={!disabled && amount > 0 ? () => adjust(-budgetIncrement) : undefined}
          increase={!disabled && amount < Number.MAX_SAFE_INTEGER ? () => adjust(budgetIncrement) : undefined}>
          <input id="estimated-budget" aria-describedby="budget-increment" type="number" inputMode="numeric"
            value={value} onChange={event => onChange(event.target.value)} min="1" max={Number.MAX_SAFE_INTEGER}
            step="1" placeholder="—" required disabled={disabled} />
        </CounterControls>
      </div>
    </div>
  );
}

export default function EnquiryPage() {
  const [step, setStep] = useState(0);
  const [q, setAnswers] = useState(initial);
  const [status, setStatus] = useState("");
  const heading = useRef(null);
  const changedStep = useRef(false);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("destination");
    const place = destinations.find(item => item.slug === slug);
    if (place) setAnswers(previous => ({ ...previous, destination: place.name }));
  }, []);
  useEffect(() => {
    if (!changedStep.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step, status === "sent"]);
  function update(fields) {
    setAnswers(previous => ({ ...previous, ...fields }));
    setStatus("");
  }
  function move(next) {
    changedStep.current = true;
    setStatus("");
    setStep(next);
  }
  function field(label, key, type, props = {}, className = "enquiry-field") {
    return <label key={key} className={className}>{label}
      <input type={type} required value={q[key]} {...props} onChange={event => update({ [key]: event.target.value })} />
    </label>;
  }
  const datesIncomplete = step === 1 && (
    (q.timing === timings[0] && !q.end) ||
    (q.timing === timings[1] && !q.months.length && !q.flexibleYear)
  );
  async function submit(event) {
    event.preventDefault();
    if (datesIncomplete) return;
    if (step < contactStep) return move(step + 1);
    if (status === "sending") return;
    const phoneText = q.phone.trim();
    const phone = phoneText && parsePhoneNumber(phoneText, { defaultCountry: q.phoneCountry, extract: false });
    if (phoneText && !phone?.isPossible()) {
      setStatus("invalid-phone");
      event.currentTarget.querySelector("#enquiry-phone")?.focus();
      return;
    }
    const answers = {
      destination: q.destination, timing: q.timing,
      ...(q.timing === timings[0] && { start: q.start, end: q.end }),
      ...(q.timing === timings[1] && { months: q.months, flexibleYear: q.flexibleYear }),
      party: q.party, adults: q.adults, teens: q.teens, children: q.children,
      budgetUsd: q.budgetUndecided ? null : Number(q.budget),
      first: q.first.trim(), last: q.last.trim(), email: q.email.trim(),
      phone: phone ? phone.formatInternational() : "",
    };
    if (!validEnquiry(answers)) return setStatus("invalid");
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(answers) });
      if (!response.ok || (await response.json()).sent !== true) throw new Error("Delivery unavailable");
      setStatus("sent");
    } catch {
      setStatus("delivery-error");
    }
  }
  return <main id="main" className="enquiry-main">
    <LiquidLink className="enquiry-close" href="/index.html" aria-label="Close questionnaire and return to homepage">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M5 5 19 19M19 5 5 19" />
      </svg>
    </LiquidLink>
    <ol className="enquiry-rail" aria-label="Enquiry progress" style={{ "--progress": step / (stages.length - 1) }}>
      {stages.map((label, i) => <li key={label} aria-current={step === i ? "step" : undefined} className={i < step ? "complete" : undefined}>
        {i < step && status !== "sent" ? (
          <button type="button" disabled={status === "sending"} onClick={() => move(i)} aria-label={"Edit " + label}>
            <span className="step-number">✓</span><span className="step-name">{label}</span>
          </button>
        ) : <span><span className="step-number">{i + 1}</span><span className="step-name">{label}</span></span>}
      </li>)}
    </ol>
    <section className="enquiry-panel" aria-labelledby="enquiry-title">
      <p className="eyebrow">Your Kenya trip {status !== "sent" && <> · Step {step + 1} of {stages.length}</>}</p>
      <h1 id="enquiry-title" ref={heading} tabIndex="-1">{status === "sent" ? "Your enquiry is on its way." : titles[step]}</h1>
      {status === "sent" ? <p>Thank you, {q.first.trim()}. We’ll reply to {q.email.trim()} about your trip.</p> :
        <form onSubmit={submit}>
          <fieldset key={step} disabled={status === "sending"} aria-labelledby="enquiry-title">
            {step === 0 && <Choices name="destination" options={destinationOptions} value={q.destination} onChange={destination => update({ destination })} />}
            {step === 1 && <>
              <Choices name="timing" options={timings} value={q.timing} onChange={timing => update({ timing })} />
              {q.timing === timings[0] && <ExactDates start={q.start} end={q.end} onChange={update} />}
              {q.timing === timings[1] && <ApproximateDates months={q.months} flexibleYear={q.flexibleYear} onChange={update} />}
            </>}
            {step === 2 && <>
              <Choices name="party" options={parties} value={q.party} onChange={party => update({ party, adults: party === "Solo" ? 1 : 2, teens: 0, children: 0 })} />
              {(q.party === "Couple" || q.party === "Solo") && <p>{q.party === "Solo" ? "1 adult" : "2 adults"}</p>}
              {(q.party === "Family" || q.party === "Friends") && <div className="traveller-counters" role="group" aria-label="Travellers by age">
                <TravellerCounter label="Adults" ages="Ages 18+" value={q.adults} min={q.party === "Friends" ? 2 : 1} onChange={adults => update({ adults })} />
                {q.party === "Family" && <>
                  <TravellerCounter label="Teenagers" ages="Ages 13–17" value={q.teens} onChange={teens => update({ teens })} />
                  <TravellerCounter label="Children" ages="Ages 0–12" value={q.children} onChange={children => update({ children })} />
                </>}
              </div>}
            </>}
            {step === budgetStep && <div className="enquiry-budget">
              <BudgetCounter value={q.budget} disabled={q.budgetUndecided} onChange={budget => update({ budget })} />
              <div className="enquiry-options">
                <label className="liquid-button">
                  <input type="checkbox" checked={q.budgetUndecided}
                    onChange={event => update({ budgetUndecided: event.target.checked })} />
                  <LiquidButtonContent>{undecided}</LiquidButtonContent>
                </label>
              </div>
            </div>}
            {step === contactStep && <>
              <div className="enquiry-fields">
                {field("First name", "first", "text", { autoComplete: "given-name", maxLength: 100, pattern: ".*\\S.*" })}
                {field("Surname", "last", "text", { autoComplete: "family-name", maxLength: 100, pattern: ".*\\S.*" })}
                {field("Email", "email", "email", { autoComplete: "email", maxLength: 254 }, "enquiry-field enquiry-field-wide")}
                <PhoneField country={q.phoneCountry} value={q.phone} invalid={status === "invalid-phone"} onChange={update} />
              </div>
              <a className="enquiry-policy" href="/privacy-policy.html" target="_blank" rel="noreferrer">Privacy policy</a>
            </>}
          </fieldset>
          {status === "invalid" && <p role="alert">Please check your email address and contact details.</p>}
          {status === "delivery-error" && <p role="alert">We couldn’t confirm delivery. Your answers are still here. Please try again or <a href="/contact.html" target="_blank" rel="noreferrer">contact us</a>.</p>}
          <div className="enquiry-actions">
            {step > 0 && <LiquidButton type="button" disabled={status === "sending"} onClick={() => move(step - 1)}>Back</LiquidButton>}
            <LiquidButton className="button button-primary" disabled={status === "sending" || datesIncomplete || (step === 0 && !q.destination) || (step === 1 && !q.timing) || (step === 2 && !q.party)}>{step < contactStep ? "Continue" : status === "sending" ? "Sending…" : "Send enquiry"}</LiquidButton>
          </div>
        </form>}
    </section>
  </main>;
}
