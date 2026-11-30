import { useState } from "react";

function emptyToNull(value) {
  const text = String(value ?? "").trim();
  return text === "" ? null : text;
}

function validDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function initialForm(pet) {
  if (!pet) {
    return {
      owner_id: "",
      pet_name: "",
      species: "Dog",
      sex: "",
      breed: "",
      color_markings: "",
      age_years: "",
      description: "",
      photo: "",
      is_vaccinated: false,
      vaccine_name: "",
      last_vaccination_date: "",
    };
  }
  return {
    owner_id: pet.owner_id ?? "",
    pet_name: pet.pet_name ?? "",
    species: pet.species ?? "Dog",
    sex: pet.sex ?? "",
    breed: pet.breed ?? "",
    color_markings: pet.color_markings ?? "",
    age_years: pet.age_years ?? "",
    description: pet.description ?? "",
    photo: pet.photo ?? "",
    is_vaccinated: Boolean(pet.is_vaccinated),
    vaccine_name: pet.vaccine_name ?? "",
    last_vaccination_date: pet.last_vaccination_date ?? "",
  };
}

export default function PetForm({ mode, pet, owners, submitting, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => initialForm(pet));
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const payload = {};

    const ownerId = Number(form.owner_id);
    if (!Number.isInteger(ownerId) || ownerId <= 0) nextErrors.owner_id = "Owner is required";
    else payload.owner_id = ownerId;

    const petName = String(form.pet_name).trim();
    if (!petName) nextErrors.pet_name = "Pet name is required";
    else if (petName.length > 10) nextErrors.pet_name = "Pet name must be 10 characters or less";
    else payload.pet_name = petName;

    if (!["Dog", "Cat"].includes(form.species)) nextErrors.species = "Species must be Dog or Cat";
    else payload.species = form.species;

    const sex = String(form.sex).trim();
    if (sex !== "" && !["Male", "Female"].includes(sex)) nextErrors.sex = "Sex must be Male or Female";
    payload.sex = sex === "" ? null : sex;

    const breed = emptyToNull(form.breed);
    if (breed && breed.length > 10) nextErrors.breed = "Breed must be 10 characters or less";
    payload.breed = breed;

    const color = emptyToNull(form.color_markings);
    if (color && color.length > 10) nextErrors.color_markings = "Color markings must be 10 characters or less";
    payload.color_markings = color;

    const photo = emptyToNull(form.photo);
    if (photo && photo.length > 255) nextErrors.photo = "Photo URL must be 255 characters or less";
    payload.photo = photo;

    payload.description = emptyToNull(form.description);

    if (form.age_years === "" || form.age_years === null || form.age_years === undefined) {
      payload.age_years = null;
    } else {
      const age = Number(form.age_years);
      if (!Number.isInteger(age) || age < 0) nextErrors.age_years = "Age must be a whole number 0 or more";
      else payload.age_years = age;
    }

    payload.is_vaccinated = Boolean(form.is_vaccinated);

    const vaccineName = emptyToNull(form.vaccine_name);
    const lastVaccinationDate = emptyToNull(form.last_vaccination_date);

    if (vaccineName && vaccineName.length > 20) nextErrors.vaccine_name = "Vaccine name must be 20 characters or less";
    if (lastVaccinationDate && !validDate(lastVaccinationDate)) nextErrors.last_vaccination_date = "Enter a valid date";

    if (payload.is_vaccinated) {
      if (!vaccineName) nextErrors.vaccine_name = nextErrors.vaccine_name || "Vaccine name is required when vaccinated";
      if (!lastVaccinationDate) nextErrors.last_vaccination_date = nextErrors.last_vaccination_date || "Last vaccination date is required when vaccinated";
      payload.vaccine_name = vaccineName;
      payload.last_vaccination_date = lastVaccinationDate;
    } else {
      if (vaccineName) nextErrors.vaccine_name = "Vaccine name must be empty when not vaccinated";
      if (lastVaccinationDate) nextErrors.last_vaccination_date = "Last vaccination date must be empty when not vaccinated";
      payload.vaccine_name = null;
      payload.last_vaccination_date = null;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit(payload);
  }

  return (
    <form className="pet-form" onSubmit={handleSubmit} noValidate>
      <h2>{mode === "edit" ? "Edit pet" : "Add pet"}</h2>
      <div className="form-grid">
        <label className="field">
          <span>Owner *</span>
          <select name="owner_id" value={form.owner_id} onChange={handleChange} required>
            <option value="">Select owner</option>
            {owners.map((owner) => (
              <option key={owner.owner_id} value={owner.owner_id}>
                {owner.full_name}
              </option>
            ))}
          </select>
          {errors.owner_id && <small className="field-error">{errors.owner_id}</small>}
        </label>

        <label className="field">
          <span>Pet name *</span>
          <input name="pet_name" value={form.pet_name} onChange={handleChange} maxLength={10} required />
          {errors.pet_name && <small className="field-error">{errors.pet_name}</small>}
        </label>

        <label className="field">
          <span>Species *</span>
          <select name="species" value={form.species} onChange={handleChange} required>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
          </select>
          {errors.species && <small className="field-error">{errors.species}</small>}
        </label>

        <label className="field">
          <span>Sex</span>
          <select name="sex" value={form.sex} onChange={handleChange}>
            <option value="">Unknown</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          {errors.sex && <small className="field-error">{errors.sex}</small>}
        </label>

        <label className="field">
          <span>Breed</span>
          <input name="breed" value={form.breed} onChange={handleChange} maxLength={10} />
          {errors.breed && <small className="field-error">{errors.breed}</small>}
        </label>

        <label className="field">
          <span>Color markings</span>
          <input name="color_markings" value={form.color_markings} onChange={handleChange} maxLength={10} />
          {errors.color_markings && <small className="field-error">{errors.color_markings}</small>}
        </label>

        <label className="field">
          <span>Age (years)</span>
          <input name="age_years" type="number" min="0" step="1" value={form.age_years} onChange={handleChange} />
          {errors.age_years && <small className="field-error">{errors.age_years}</small>}
        </label>

        <label className="field">
          <span>Photo URL</span>
          <input name="photo" type="url" value={form.photo} onChange={handleChange} />
          {errors.photo && <small className="field-error">{errors.photo}</small>}
        </label>

        <label className="field field-full">
          <span>Description</span>
          <textarea name="description" value={form.description} onChange={handleChange} rows="3" />
        </label>

        <label className="field field-checkbox">
          <input name="is_vaccinated" type="checkbox" checked={form.is_vaccinated} onChange={handleChange} />
          <span>Vaccinated</span>
        </label>

        <label className="field">
          <span>Vaccine name</span>
          <input name="vaccine_name" value={form.vaccine_name} onChange={handleChange} maxLength={20} disabled={!form.is_vaccinated} />
          {errors.vaccine_name && <small className="field-error">{errors.vaccine_name}</small>}
        </label>

        <label className="field">
          <span>Last vaccination date</span>
          <input name="last_vaccination_date" type="date" value={form.last_vaccination_date} onChange={handleChange} disabled={!form.is_vaccinated} />
          {errors.last_vaccination_date && <small className="field-error">{errors.last_vaccination_date}</small>}
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : mode === "edit" ? "Save changes" : "Add pet"}</button>
        <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>Cancel</button>
      </div>
    </form>
  );
}
