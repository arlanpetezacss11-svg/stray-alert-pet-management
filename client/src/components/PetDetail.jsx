function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
}

export default function PetDetail({ pet, onBack, onEdit, onDelete }) {
  if (!pet) {
    return (
      <section className="detail">
        <button type="button" className="secondary" onClick={onBack}>← Back to list</button>
        <p className="empty">Pet not found.</p>
      </section>
    );
  }

  return (
    <section className="detail">
      <button type="button" className="secondary" onClick={onBack}>← Back to list</button>
      <div className="detail-head">
        <div>
          <h2>{pet.pet_name}</h2>
          <div className="badges">
            <span className="badge">{pet.species}</span>
            {pet.sex && <span className="badge badge-muted">{pet.sex}</span>}
            <span className={`badge ${pet.is_vaccinated ? "badge-ok" : "badge-warn"}`}>
              {pet.is_vaccinated ? "Vaccinated" : "Not vaccinated"}
            </span>
          </div>
        </div>
        <div className="detail-actions">
          <button type="button" onClick={() => onEdit(pet)}>Edit</button>
          <button type="button" className="danger" onClick={() => onDelete(pet)}>Delete</button>
        </div>
      </div>

      <div className="detail-body">
        {pet.photo ? (
          <img className="pet-photo" src={pet.photo} alt={`${pet.pet_name} photo`} />
        ) : (
          <div className="pet-photo placeholder">No photo</div>
        )}
        <dl className="detail-grid">
          <div><dt>Owner</dt><dd>{pet.owner_name || "Unknown"}{pet.owner_email ? ` (${pet.owner_email})` : ""}</dd></div>
          <div><dt>Breed</dt><dd>{pet.breed || "—"}</dd></div>
          <div><dt>Color markings</dt><dd>{pet.color_markings || "—"}</dd></div>
          <div><dt>Age</dt><dd>{pet.age_years === null || pet.age_years === undefined ? "Unknown" : `${pet.age_years} years`}</dd></div>
          <div><dt>Vaccinated</dt><dd>{pet.is_vaccinated ? "Yes" : "No"}</dd></div>
          <div><dt>Vaccine</dt><dd>{pet.vaccine_name || "—"}</dd></div>
          <div><dt>Last vaccination</dt><dd>{formatDate(pet.last_vaccination_date)}</dd></div>
          <div><dt>Registered</dt><dd>{formatDate(pet.registered_date)}</dd></div>
          <div className="detail-full"><dt>Description</dt><dd>{pet.description || "—"}</dd></div>
        </dl>
      </div>
    </section>
  );
}
