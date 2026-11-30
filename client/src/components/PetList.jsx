function formatAge(age) {
  if (age === null || age === undefined || age === "") return "Unknown";
  return `${age} yr${Number(age) === 1 ? "" : "s"}`;
}

export default function PetList({ pets, onSelect, onEdit, onDelete }) {
  if (pets.length === 0) {
    return <p className="empty">No pets found. Try changing the search or filters.</p>;
  }

  return (
    <div className="pet-grid">
      {pets.map((pet) => (
        <article key={pet.pet_id} className="pet-card">
          <div className="pet-card-top">
            <h3>{pet.pet_name}</h3>
            <div className="badges">
              <span className="badge">{pet.species}</span>
              {pet.sex && <span className="badge badge-muted">{pet.sex}</span>}
              <span className={`badge ${pet.is_vaccinated ? "badge-ok" : "badge-warn"}`}>
                {pet.is_vaccinated ? "Vaccinated" : "Not vaccinated"}
              </span>
            </div>
          </div>
          <p className="pet-owner">Owner: {pet.owner_name || "Unknown"}</p>
          <p className="pet-meta">
            {[pet.breed, pet.color_markings, formatAge(pet.age_years)].filter(Boolean).join(" · ")}
          </p>
          <div className="pet-actions">
            <button type="button" onClick={() => onSelect(pet)}>View</button>
            <button type="button" className="secondary" onClick={() => onEdit(pet)}>Edit</button>
            <button type="button" className="danger" onClick={() => onDelete(pet)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
