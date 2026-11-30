import express from "express";
import cors from "cors";
import "dotenv/config";
import { pool } from "./db.js";

const app = express();

app.use(express.json());
app.use(
  cors({
    // Allow any local origin while developing; restrict to CLIENT_URL on Vercel.
    origin: process.env.VERCEL ? [process.env.CLIENT_URL].filter(Boolean) : true,
  })
);

function handleError(res, err, message) {
  console.error(err);
  res.status(500).json({ error: message });
}

function getId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid ID" });
    return null;
  }
  return id;
}

function toBool(value) {
  if (value === true || value === 1 || value === "true" || value === "1") return true;
  if (value === false || value === 0 || value === "false" || value === "0") return false;
  return undefined;
}

function optionalText(value, maxLength, label, errors) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  if (text === "") return null;
  if (maxLength && text.length > maxLength) {
    errors.push(`${label} must be ${maxLength} characters or less`);
    return null;
  }
  return text;
}

function optionalDate(value, label, errors) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const text = String(value).trim();
  const date = new Date(`${text}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    errors.push(`${label} must be a valid date`);
    return null;
  }
  return text;
}

function validatePet(body = {}) {
  const errors = [];
  const data = {};

  const ownerId = Number(body.owner_id);
  if (!Number.isInteger(ownerId) || ownerId <= 0) {
    errors.push("Owner is required");
  } else {
    data.owner_id = ownerId;
  }

  const petName = String(body.pet_name ?? "").trim();
  if (!petName) {
    errors.push("Pet name is required");
  } else if (petName.length > 10) {
    errors.push("Pet name must be 10 characters or less");
  } else {
    data.pet_name = petName;
  }

  const species = String(body.species ?? "").trim();
  if (!["Dog", "Cat"].includes(species)) {
    errors.push("Species must be Dog or Cat");
  } else {
    data.species = species;
  }

  const sex = String(body.sex ?? "").trim();
  if (sex === "") {
    data.sex = null;
  } else if (["Male", "Female"].includes(sex)) {
    data.sex = sex;
  } else {
    errors.push("Sex must be Male or Female");
  }

  data.breed = optionalText(body.breed, 10, "Breed", errors);
  data.color_markings = optionalText(body.color_markings, 10, "Color markings", errors);
  data.photo = optionalText(body.photo, 255, "Photo URL", errors);

  if (body.description === undefined || body.description === null || String(body.description).trim() === "") {
    data.description = null;
  } else {
    data.description = String(body.description).trim();
  }

  if (body.age_years === undefined || body.age_years === null || body.age_years === "") {
    data.age_years = null;
  } else {
    const age = Number(body.age_years);
    if (!Number.isInteger(age) || age < 0) {
      errors.push("Age must be a whole number 0 or more");
    } else {
      data.age_years = age;
    }
  }

  const vaccinated = toBool(body.is_vaccinated);
  if (vaccinated === undefined) {
    errors.push("Vaccination status is required");
  } else {
    data.is_vaccinated = vaccinated;
  }

  const vaccineName = optionalText(body.vaccine_name, 20, "Vaccine name", errors);
  const lastVaccinationDate = optionalDate(body.last_vaccination_date, "Last vaccination date", errors);

  if (data.is_vaccinated === false) {
    if (vaccineName !== null) errors.push("Vaccine name must be empty when the pet is not vaccinated");
    if (lastVaccinationDate !== null) errors.push("Last vaccination date must be empty when the pet is not vaccinated");
    data.vaccine_name = null;
    data.last_vaccination_date = null;
  } else if (data.is_vaccinated === true) {
    if (vaccineName === null) errors.push("Vaccine name is required when the pet is vaccinated");
    if (lastVaccinationDate === null) errors.push("Last vaccination date is required when the pet is vaccinated");
    data.vaccine_name = vaccineName;
    data.last_vaccination_date = lastVaccinationDate;
  } else {
    data.vaccine_name = vaccineName;
    data.last_vaccination_date = lastVaccinationDate;
  }

  return { data, errors };
}

async function fetchPet(id) {
  const { rows } = await pool.query(
    `SELECT p.*, o.full_name AS owner_name, o.email AS owner_email
     FROM pets p
     JOIN owners o ON o.owner_id = p.owner_id
     WHERE p.pet_id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function ownerExists(ownerId) {
  const { rowCount } = await pool.query("SELECT owner_id FROM owners WHERE owner_id = $1", [ownerId]);
  return rowCount > 0;
}

app.get("/api/owners", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT owner_id, full_name, email FROM owners ORDER BY full_name");
    res.json(rows);
  } catch (err) {
    handleError(res, err, "Could not fetch owners");
  }
});

app.get("/api/pets", async (req, res) => {
  try {
    const { q, species, sex, is_vaccinated, owner_id } = req.query;
    const params = [];
    const where = [];

    if (q && String(q).trim() !== "") {
      params.push(`%${String(q).trim()}%`);
      const i = params.length;
      where.push(
        `(p.pet_name ILIKE $${i} OR p.breed ILIKE $${i} OR p.color_markings ILIKE $${i} OR p.description ILIKE $${i} OR o.full_name ILIKE $${i})`
      );
    }
    if (species) {
      params.push(species);
      where.push(`p.species = $${params.length}`);
    }
    if (sex) {
      params.push(sex);
      where.push(`p.sex = $${params.length}`);
    }
    if (is_vaccinated === "true" || is_vaccinated === "false") {
      params.push(is_vaccinated === "true");
      where.push(`p.is_vaccinated = $${params.length}`);
    }
    if (owner_id) {
      const ownerId = Number(owner_id);
      if (Number.isInteger(ownerId) && ownerId > 0) {
        params.push(ownerId);
        where.push(`p.owner_id = $${params.length}`);
      }
    }

    let sql = `SELECT p.*, o.full_name AS owner_name
               FROM pets p
               JOIN owners o ON o.owner_id = p.owner_id`;
    if (where.length) sql += ` WHERE ${where.join(" AND ")}`;
    sql += " ORDER BY p.pet_id DESC";

    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    handleError(res, err, "Could not fetch pets");
  }
});

app.get("/api/pets/:id", async (req, res) => {
  try {
    const id = getId(req, res);
    if (id === null) return;
    const pet = await fetchPet(id);
    if (!pet) return res.status(404).json({ error: "Pet not found" });
    res.json(pet);
  } catch (err) {
    handleError(res, err, "Could not fetch pet");
  }
});

app.post("/api/pets", async (req, res) => {
  try {
    const { data, errors } = validatePet(req.body);
    if (errors.length) {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors });
    }
    if (!(await ownerExists(data.owner_id))) {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Owner not found"] });
    }

    const { rows } = await pool.query(
      `INSERT INTO pets (
        owner_id, pet_name, species, sex, breed, color_markings, age_years,
        description, photo, is_vaccinated, vaccine_name, last_vaccination_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING pet_id`,
      [
        data.owner_id,
        data.pet_name,
        data.species,
        data.sex,
        data.breed,
        data.color_markings,
        data.age_years,
        data.description,
        data.photo,
        data.is_vaccinated,
        data.vaccine_name,
        data.last_vaccination_date,
      ]
    );

    const pet = await fetchPet(rows[0].pet_id);
    res.status(201).json(pet);
  } catch (err) {
    if (err.code === "23503") {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Owner not found"] });
    }
    if (err.code === "23514") {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Data violates database rules"] });
    }
    handleError(res, err, "Could not save the pet");
  }
});

app.put("/api/pets/:id", async (req, res) => {
  try {
    const id = getId(req, res);
    if (id === null) return;

    const { data, errors } = validatePet(req.body);
    if (errors.length) {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors });
    }
    if (!(await ownerExists(data.owner_id))) {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Owner not found"] });
    }

    const result = await pool.query(
      `UPDATE pets
       SET owner_id = $1,
           pet_name = $2,
           species = $3,
           sex = $4,
           breed = $5,
           color_markings = $6,
           age_years = $7,
           description = $8,
           photo = $9,
           is_vaccinated = $10,
           vaccine_name = $11,
           last_vaccination_date = $12
       WHERE pet_id = $13`,
      [
        data.owner_id,
        data.pet_name,
        data.species,
        data.sex,
        data.breed,
        data.color_markings,
        data.age_years,
        data.description,
        data.photo,
        data.is_vaccinated,
        data.vaccine_name,
        data.last_vaccination_date,
        id,
      ]
    );

    if (result.rowCount === 0) return res.status(404).json({ error: "Pet not found" });
    res.json(await fetchPet(id));
  } catch (err) {
    if (err.code === "23503") {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Owner not found"] });
    }
    if (err.code === "23514") {
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Data violates database rules"] });
    }
    handleError(res, err, "Could not update the pet");
  }
});

app.delete("/api/pets/:id", async (req, res) => {
  try {
    const id = getId(req, res);
    if (id === null) return;
    const result = await pool.query("DELETE FROM pets WHERE pet_id = $1", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "Pet not found" });
    res.status(204).end();
  } catch (err) {
    handleError(res, err, "Could not delete the pet");
  }
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;
