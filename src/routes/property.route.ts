import { Router } from 'express';
import {
    createProperty,
    deleteProperty,
    getAvailability,
    getPropertyById,
    listProperties,
    updateProperty,
} from '../controllers/property.controller';
import { adminOnly } from '../middleware/admin-only';
import { authenticate } from '../middleware/auth';
import { validateAvailability, validateCreateProperty, validateUpdateProperty } from '../middleware/validators';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: Property management and booking availability
 */

/**
 * @swagger
 * /properties:
 *   get:
 *     summary: List all properties
 *     tags: [Properties]
 *     responses:
 *       200:
 *         description: List of properties
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Property'
 */
router.get('/', listProperties);

/**
 * @swagger
 * /properties/{id}:
 *   get:
 *     summary: Get a property by ID
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Property ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Property details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       404:
 *         description: Property not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', getPropertyById);

/**
 * @swagger
 * /properties:
 *   post:
 *     summary: Create a new property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PropertyInput'
 *           example:
 *             title: "Cozy Cottage"
 *             description: "A lovely place to stay"
 *             pricePerNight: 120.5
 *             availableFrom: "2025-08-01"
 *             availableTo: "2025-12-31"
 *             createdBy: 1
 *     responses:
 *       201:
 *         description: Property created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
    '/', 
    authenticate, 
    adminOnly, 
    validateCreateProperty, 
    createProperty
);

/**
 * @swagger
 * /properties/{id}:
 *   put:
 *     summary: Update a property by ID
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PropertyUpdateInput'
 *     responses:
 *       200:
 *         description: Property updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Property not found
*/
router.put(
    '/:id', 
    authenticate, 
    adminOnly, 
    validateUpdateProperty,
    updateProperty
);

/**
 * @swagger
 * /properties/{id}:
 *   delete:
 *     summary: Delete a property by ID
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Property ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Property deleted successfully
 *       404:
 *         description: Property not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/:id', authenticate, adminOnly,  deleteProperty);

/**
 * @swagger
 * /properties/{id}/availability:
 *   get:
 *     summary: Check property availability
 *     description: |
 *       Returns available date ranges between requested dates, considering:
 *       - Property's configured availability window
 *       - Existing bookings that block dates
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: from
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: "2025-01-01"
 *           description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: "2025-01-10"
 *           description: End date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Successfully returned available slots
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AvailabilityWindow'
 *       400:
 *         description: Invalid request
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/AvailabilityError'
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Property not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id/availability', validateAvailability, getAvailability);

export default router;
