import { useEffect, useState } from "react";
import { api } from "./api.js";
import PetList from "./components/PetList.jsx";
import PetForm from "./components/PetForm.jsx";
import PetDetail from "./components/PetDetail.jsx";

const emptyFilters = { q: "", species: "", sex: "", is_vaccinated: "", owner_id: "" };

export default function App() {
  const [pets, setPets] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [view, setView] = useState({ name: "list" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    api.listOwners().then(setOwners).catch(() => setOwners([]));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.listPets(filters);
        if (active) {
          setPets(data);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load pets");
          setPets([]);
          setLoading(false);
        }
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters]);

  function openDetail(pet) {
    setError("");
    setSuccess("");
    setView({ name: "detail", pet });
  }

  function openAdd() {
    setError("");
    setSuccess("");
    setView({ name: "form", mode: "add", pet: null });
  }

  function openEdit(pet) {
    setError("");
    setSuccess("");
    setView({ name: "form", mode: "edit", pet });
  }

  function backToList() {
    setError("");
    setView({ name: "list" });
  }

  async function refreshPets() {
    const data = await api.listPets(filters);
    setPets(data);
  }

  async function handleSubmit(payload) {
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      if (view.mode === "edit") {
        await api.updatePet(view.pet.pet_id, payload);
        setSuccess("Pet updated successfully.");
      } else {
        await api.createPet(payload);
        setSuccess("Pet added successfully.");
      }
      await refreshPets();
      setView({ name: "list" });
    } catch (err) {
      setError(err.errors?.length ? err.errors.join(" ") : err.message || "Could not save pet");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setError("");
    setSuccess("");
    try {
      await api.deletePet(deleting.pet_id);
      setSuccess(`Deleted ${deleting.pet_name}.`);
      setDeleting(null);
      if (view.name === "detail" && view.pet?.pet_id === deleting.pet_id) {
        setView({ name: "list" });
      }
      await refreshPets();
    } catch (err) {
      setError(err.message || "Could not delete pet");
    }
  }

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Stray Alert</h1>
          <p>Pet management for registered pets</p>
        </div>
        {view.name === "list" && <button type="button" onClick={openAdd}>+ Add pet</button>}
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")} aria-label="Dismiss success">×</button>
        </div>
      )}

      {view.name === "list" && (
        <main>
          <div className="toolbar">
            <label className="field field-search">
              <span>Search</span>
              <input
                type="search"
                placeholder="Name, breed, color, owner…"
                value={filters.q}
                onChange={(event) => updateFilter("q", event.target.value)}
              />
            </label>
            <label className="field">
              <span>Species</span>
              <select value={filters.species} onChange={(event) => updateFilter("species", event.target.value)}>
                <option value="">All</option>
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
              </select>
            </label>
            <label className="field">
              <span>Sex</span>
              <select value={filters.sex} onChange={(event) => updateFilter("sex", event.target.value)}>
                <option value="">All</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </label>
            <label className="field">
              <span>Vaccination</span>
              <select value={filters.is_vaccinated} onChange={(event) => updateFilter("is_vaccinated", event.target.value)}>
                <option value="">All</option>
                <option value="true">Vaccinated</option>
                <option value="false">Not vaccinated</option>
              </select>
            </label>
            <label className="field">
              <span>Owner</span>
              <select value={filters.owner_id} onChange={(event) => updateFilter("owner_id", event.target.value)}>
                <option value="">All owners</option>
                {owners.map((owner) => (
                  <option key={owner.owner_id} value={owner.owner_id}>{owner.full_name}</option>
                ))}
              </select>
            </label>
          </div>

          {loading ? <p className="empty">Loading pets…</p> : <PetList pets={pets} onSelect={openDetail} onEdit={openEdit} onDelete={setDeleting} />}
        </main>
      )}

      {view.name === "detail" && (
        <main>
          <PetDetail pet={view.pet} onBack={backToList} onEdit={openEdit} onDelete={setDeleting} />
        </main>
      )}

      {view.name === "form" && (
        <main>
          <PetForm
            mode={view.mode}
            pet={view.pet}
            owners={owners}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={backToList}
          />
        </main>
      )}

      {deleting && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="modal">
            <h3 id="delete-title">Delete {deleting.pet_name}?</h3>
            <p>This will permanently remove the pet record. This action cannot be undone.</p>
            <div className="form-actions">
              <button type="button" className="danger" onClick={confirmDelete}>Delete</button>
              <button type="button" className="secondary" onClick={() => setDeleting(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
