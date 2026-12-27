const Supplier = require("../models/Supplier");

const createSupplier = async (req, res) => {
    try {
        const { companyName, contactPerson, email, phone, address } =
            req.body;

        if (!companyName || !contactPerson || !email || !phone || !address) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        const supplier = await Supplier.create({
            companyName,
            contactPerson,
            email,
            phone,
            address
        });

        return res.status(201).json({
            message: "Supplier created successfully.",
            supplier
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Failed to create supplier.",
            error: error.message
        });
    }
};

const getSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find().sort({
            createdAt: -1
        });

        return res.status(200).json(suppliers);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch suppliers.",
            error: error.message
        });
    }
};

module.exports = {
    createSupplier,
    getSuppliers
};
