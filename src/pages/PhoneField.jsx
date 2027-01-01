import { LiquidButton } from "../LiquidButton.jsx";
import { useRef, useState } from "react";
import { getCountries, getCountryCallingCode } from "libphonenumber-js/min";

const countryNames = new Intl.DisplayNames("en", { type: "region" });
const countries = getCountries().map(code => ({
  code,
  name: countryNames.of(code),
  prefix: "+" + getCountryCallingCode(code),
})).sort((a, b) => a.name.localeCompare(b.name, "en"));

function searchKey(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "");
}

export default function PhoneField({ country, value, invalid, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const toggle = useRef(null);
  const prefix = "+" + getCountryCallingCode(country);
  const flag = String.fromCodePoint(...Array.from(country, letter => letter.charCodeAt(0) + 127397));
  const query = searchKey(search.trim());
  const matches = open ? countries.filter(item =>
    searchKey(item.name).includes(query) || item.code.toLowerCase() === query ||
    item.prefix.startsWith(query.startsWith("+") ? query : "+" + query)
  ) : [];

  function closePicker() {
    setOpen(false);
    setSearch("");
    toggle.current?.focus();
  }

  return (
    <div className="enquiry-field enquiry-field-wide" onKeyDown={event => {
      if (open && event.key === "Escape") {
        event.preventDefault();
        closePicker();
      }
    }}>
      <label htmlFor="enquiry-phone">Phone number (optional)</label>
      <div className="enquiry-phone">
        <LiquidButton className="phone-country" type="button" ref={toggle} aria-expanded={open}
          aria-controls={open ? "phone-country-picker" : undefined}
          aria-label={`Phone country or region, ${countryNames.of(country)} (${prefix})`}
          onClick={() => open ? closePicker() : setOpen(true)}>
          <span className="phone-flag" aria-hidden="true">{flag}</span>
          <span className="phone-chevron" aria-hidden="true">⌄</span>
        </LiquidButton>
        {!value.trimStart().startsWith("+") && <span className="phone-prefix" aria-hidden="true">{prefix}</span>}
        <input id="enquiry-phone" type="tel" autoComplete="tel-national" maxLength={50} value={value}
          aria-invalid={invalid || undefined} aria-describedby={invalid ? "enquiry-phone-error" : undefined}
          onChange={event => onChange({ phone: event.target.value })} />
      </div>
      {open && <div className="phone-country-picker" id="phone-country-picker">
        <input type="search" autoFocus aria-label="Search countries or calling codes"
          placeholder="Search country or calling code" value={search} onChange={event => setSearch(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (matches.length === 1) {
                onChange({ phoneCountry: matches[0].code });
                closePicker();
              }
            }
          }} />
        {matches.length > 0 ? <ul className="phone-country-results" aria-label="Matching countries">
          {matches.map(item => <li key={item.code}>
            <LiquidButton type="button" aria-pressed={item.code === country} onClick={() => {
              onChange({ phoneCountry: item.code });
              closePicker();
            }}>
              <span>{item.name}</span><span>{item.prefix}</span>
            </LiquidButton>
          </li>)}
        </ul> : <p role="status">No matching countries.</p>}
      </div>}
      {invalid && <p id="enquiry-phone-error" role="alert">Enter a complete phone number or leave this field blank.</p>}
    </div>
  );
}
