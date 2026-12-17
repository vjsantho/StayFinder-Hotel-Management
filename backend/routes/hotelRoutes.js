const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const pool = require('../db');

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${cleanName}`);
  },
});

const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WEBP image files are allowed.'));
    }
  },
});

function handleImageUpload(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Image upload failed' });
    }
    return next();
  });
}

function deleteUploadedFile(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/')) {
    return;
  }
  const fullPath = path.join(__dirname, '..', imagePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

function removeTempUpload(file) {
  if (file && file.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }
}

function validateHotelInput(body, isEdit, hasFile) {
  const errors = {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'City Boutique';
  const hotelType = typeof body.hotel_type === 'string' && body.hotel_type.trim() ? body.hotel_type.trim() : 'Boutique Hotel';
  const rating = body.rating !== undefined && body.rating !== '' ? Number(body.rating) : 4.5;

  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const price = Number(body.price);

  if (!isEdit && !hasFile) {
    errors.image = 'Hotel image is required.';
  }

  if (title.length < 3) {
    errors.title = 'Hotel title must be at least 3 characters.';
  }

  if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }

  if (body.latitude === undefined || body.latitude === '' || Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
    errors.latitude = 'Latitude must be a valid number between -90 and 90.';
  }

  if (body.longitude === undefined || body.longitude === '' || Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
    errors.longitude = 'Longitude must be a valid number between -180 and 180.';
  }

  if (body.price === undefined || body.price === '' || Number.isNaN(price) || price <= 0) {
    errors.price = 'Price must be a valid number greater than 0.';
  }

  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Rating must be between 1 and 5.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsed: {
      title,
      description,
      latitude,
      longitude,
      price,
      category,
      hotel_type: hotelType,
      rating: Number(rating.toFixed(1)),
    },
  };
}

router.get('/', async (req, res) => {
  try {
    const {
      search = '',
      minPrice = '',
      maxPrice = '',
      category = '',
      hotelTypes = '',
      ratings = '',
      sortBy = 'default',
      offset = '0',
      limit = '5',
    } = req.query;

    const conditions = [];
    const values = [];

    if (search.trim()) {
      values.push(`%${search.trim()}%`);
      conditions.push(`title ILIKE $${values.length}`);
    }

    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      values.push(Number(minPrice));
      conditions.push(`price >= $${values.length}`);
    }

    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      values.push(Number(maxPrice));
      conditions.push(`price <= $${values.length}`);
    }

    if (category.trim() && category.trim() !== 'All Hotels') {
      values.push(category.trim());
      conditions.push(`category = $${values.length}`);
    }

    if (hotelTypes.trim()) {
      const typesArray = hotelTypes
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (typesArray.length > 0) {
        values.push(typesArray);
        conditions.push(`hotel_type = ANY($${values.length})`);
      }
    }

    if (ratings.trim()) {
      const ratingBuckets = ratings
        .split(',')
        .map((item) => Number(item.trim()))
        .filter((num) => [2, 3, 4, 5].includes(num));

      if (ratingBuckets.length > 0) {
        const ratingClauses = ratingBuckets.map((star) => {
          if (star === 5) {
            return 'rating >= 4.5';
          }
          if (star === 4) {
            return '(rating >= 4.0 AND rating < 4.5)';
          }
          if (star === 3) {
            return '(rating >= 3.0 AND rating < 4.0)';
          }
          return '(rating >= 2.0 AND rating < 3.0)';
        });
        conditions.push(`(${ratingClauses.join(' OR ')})`);
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderByClause = 'ORDER BY id DESC';
    if (sortBy === 'price_asc') {
      orderByClause = 'ORDER BY price ASC, id DESC';
    } else if (sortBy === 'price_desc') {
      orderByClause = 'ORDER BY price DESC, id DESC';
    } else if (sortBy === 'rating_desc') {
      orderByClause = 'ORDER BY rating DESC, review_count DESC, id DESC';
    }

    const parsedLimit = Math.min(Math.max(Number(limit) || 5, 1), 100);
    const parsedOffset = Math.max(Number(offset) || 0, 0);

    const countQuery = `SELECT COUNT(*)::int AS total FROM hotels ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = countResult.rows[0].total;

    const dataValues = [...values, parsedLimit, parsedOffset];
    const dataQuery = `
      SELECT * FROM hotels
      ${whereClause}
      ${orderByClause}
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}
    `;
    const hotelsResult = await pool.query(dataQuery, dataValues);

    const typeCountResult = await pool.query(
      'SELECT hotel_type, COUNT(*)::int AS count FROM hotels GROUP BY hotel_type'
    );
    const typeCounts = {};
    typeCountResult.rows.forEach((row) => {
      typeCounts[row.hotel_type] = row.count;
    });

    res.json({
      hotels: hotelsResult.rows,
      total,
      offset: parsedOffset,
      limit: parsedLimit,
      typeCounts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch hotels' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const result = await pool.query('SELECT * FROM hotels WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch hotel' });
  }
});

router.post('/', handleImageUpload, async (req, res) => {
  try {
    const { isValid, errors, parsed } = validateHotelInput(req.body, false, Boolean(req.file));
    if (!isValid) {
      removeTempUpload(req.file);
      const firstError = Object.values(errors)[0] || 'Validation failed';
      return res.status(400).json({ message: firstError, errors });
    }

    const imagePath = `/uploads/${req.file.filename}`;
    const insertQuery = `
      INSERT INTO hotels (title, description, latitude, longitude, price, category, hotel_type, rating, image_path)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await pool.query(insertQuery, [
      parsed.title,
      parsed.description,
      parsed.latitude,
      parsed.longitude,
      parsed.price,
      parsed.category,
      parsed.hotel_type,
      parsed.rating,
      imagePath,
    ]);

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    removeTempUpload(req.file);
    return res.status(500).json({ message: error.message || 'Failed to create hotel' });
  }
});

router.put('/:id', handleImageUpload, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      removeTempUpload(req.file);
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const existingResult = await pool.query('SELECT * FROM hotels WHERE id = $1', [id]);
    if (existingResult.rows.length === 0) {
      removeTempUpload(req.file);
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const existingHotel = existingResult.rows[0];
    const { isValid, errors, parsed } = validateHotelInput(req.body, true, Boolean(req.file));
    if (!isValid) {
      removeTempUpload(req.file);
      const firstError = Object.values(errors)[0] || 'Validation failed';
      return res.status(400).json({ message: firstError, errors });
    }

    const nextImagePath = req.file ? `/uploads/${req.file.filename}` : existingHotel.image_path;

    const updateQuery = `
      UPDATE hotels
      SET title = $1,
          description = $2,
          latitude = $3,
          longitude = $4,
          price = $5,
          category = $6,
          hotel_type = $7,
          rating = $8,
          image_path = $9,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [
      parsed.title,
      parsed.description,
      parsed.latitude,
      parsed.longitude,
      parsed.price,
      parsed.category,
      parsed.hotel_type,
      parsed.rating,
      nextImagePath,
      id,
    ]);

    if (req.file) {
      deleteUploadedFile(existingHotel.image_path);
    }

    return res.json(result.rows[0]);
  } catch (error) {
    removeTempUpload(req.file);
    return res.status(500).json({ message: error.message || 'Failed to update hotel' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const result = await pool.query('DELETE FROM hotels WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    deleteUploadedFile(result.rows[0].image_path);

    return res.json({
      message: 'Hotel deleted successfully',
      id: result.rows[0].id,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete hotel' });
  }
});

module.exports = router;
