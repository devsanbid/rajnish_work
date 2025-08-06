const { User, Appointment, Invoice } = require('../models');
const { Op } = require('sequelize');

const getAllInvoices = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      payment_status = '',
      patient_id = '',
      doctor_id = ''
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    if (payment_status) whereClause.payment_status = payment_status;
    if (patient_id) whereClause.patient_id = patient_id;
    if (doctor_id) whereClause.doctor_id = doctor_id;

    if (search) {
      whereClause[Op.or] = [
        { invoice_number: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const invoices = await Invoice.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
        },
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'specialty']
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['id', 'appointment_id', 'appointment_date', 'appointment_time']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['invoice_date', 'DESC']]
    });

    res.json({
      status: 'success',
      data: {
        invoices: invoices.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(invoices.count / limit),
          totalItems: invoices.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

const getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'address']
        },
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'specialty', 'qualification']
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['id', 'appointment_id', 'appointment_date', 'appointment_time', 'appointment_type']
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({
        status: 'error',
        message: 'Invoice not found'
      });
    }

    res.json({
      status: 'success',
      data: { invoice }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

const createInvoice = async (req, res) => {
  try {
    const {
      patient_id,
      doctor_id,
      appointment_id,
      total_amount,
      description,
      due_date,
      tax_amount,
      discount_amount
    } = req.body;

    const patient = await User.findOne({ where: { id: patient_id, role: 'patient' } });
    const doctor = await User.findOne({ where: { id: doctor_id, role: 'doctor' } });

    if (!patient || !doctor) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid patient or doctor ID'
      });
    }

    if (appointment_id) {
      const appointment = await Appointment.findByPk(appointment_id);
      if (!appointment) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid appointment ID'
        });
      }
    }

    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const finalAmount = parseFloat(total_amount) + parseFloat(tax_amount || 0) - parseFloat(discount_amount || 0);

    const invoice = await Invoice.create({
      invoice_number: invoiceNumber,
      patient_id,
      doctor_id,
      appointment_id,
      total_amount: finalAmount,
      due_amount: finalAmount,
      description,
      due_date,
      tax_amount: tax_amount || 0,
      discount_amount: discount_amount || 0
    });

    const newInvoice = await Invoice.findByPk(invoice.id, {
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'specialty']
        }
      ]
    });

    res.status(201).json({
      status: 'success',
      data: { invoice: newInvoice }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({
        status: 'error',
        message: 'Invoice not found'
      });
    }

    await invoice.update(req.body);

    const updatedInvoice = await Invoice.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'specialty']
        }
      ]
    });

    res.json({
      status: 'success',
      data: { invoice: updatedInvoice }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({
        status: 'error',
        message: 'Invoice not found'
      });
    }

    await invoice.destroy();

    res.json({
      status: 'success',
      message: 'Invoice deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

const markAsPaid = async (req, res) => {
  try {
    const { payment_method, paid_amount } = req.body;
    const invoice = await Invoice.findByPk(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({
        status: 'error',
        message: 'Invoice not found'
      });
    }

    const amountToPay = paid_amount || invoice.total_amount;
    const newPaidAmount = parseFloat(invoice.paid_amount) + parseFloat(amountToPay);
    const newDueAmount = parseFloat(invoice.total_amount) - newPaidAmount;

    let paymentStatus = 'partial';
    if (newDueAmount <= 0) {
      paymentStatus = 'paid';
    } else if (newPaidAmount === 0) {
      paymentStatus = 'pending';
    }

    await invoice.update({
      paid_amount: newPaidAmount,
      due_amount: Math.max(0, newDueAmount),
      payment_status: paymentStatus,
      payment_method,
      paid_date: paymentStatus === 'paid' ? new Date().toISOString().split('T')[0] : invoice.paid_date
    });

    const updatedInvoice = await Invoice.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'specialty']
        }
      ]
    });

    res.json({
      status: 'success',
      data: { invoice: updatedInvoice }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

module.exports = {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markAsPaid
};
