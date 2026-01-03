import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import axios from 'axios'
import { toast } from 'react-toastify'

const DoctorAppointments = () => {

  const { dToken, appointments, getAppointments, cancelAppointment, completeAppointment } = useContext(DoctorContext)
  const { slotDateFormat, calculateAge, currency, backendUrl } = useContext(AppContext)

  const [selectedPrescription, setSelectedPrescription] = useState(null)
  const [selectedPatientName, setSelectedPatientName] = useState("")
  const [writingPrescriptionFor, setWritingPrescriptionFor] = useState(null)
  const [formData, setFormData] = useState({
    diagnosis: '',
    medication: '',
    notes: ''
  })

  useEffect(() => {
    if (dToken) {
      getAppointments()
    }
  }, [dToken])

  const viewPrescriptions = (prescriptions, name) => {
   

    setSelectedPrescription(prescriptions)
    setSelectedPatientName(name)
  }

  const handlePrescriptionSubmit = async (userId, appointmentId) => {
    try {
      const response = await axios.post(`${backendUrl}/api/doctor/add-prescription`, {
        userId,
        appointmentId,
        ...formData
      }, {
        headers: { dToken }
      })

      if (response.data.success) {
        toast.success("Prescription added successfully")
        setWritingPrescriptionFor(null)
        setFormData({ diagnosis: '', medication: '', notes: '' })
        getAppointments()
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      toast.error("Failed to add prescription")
    }
  }

  return (
    <div className='w-full max-w-6xl m-5'>

      <p className='mb-3 text-lg font-medium'>All Appointments</p>

      <div className='bg-white border rounded text-sm max-h-[80vh] overflow-y-scroll'>
        <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 py-3 px-6 border-b'>
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p>Action</p>
        </div>

        {appointments.map((item, index) => (
          <div
            className='flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 items-center text-gray-500 py-3 px-6 border-b hover:bg-gray-50'
            key={index}
          >
            <p className='max-sm:hidden'>{index + 1}</p>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <img src={item.userData.image} className='w-8 rounded-full' alt="" />
                <p>{item.userData.name}</p>
              </div>
              <button
                className="text-blue-600 underline text-xs mt-1 w-fit"
                onClick={() => viewPrescriptions(item.userData.prescriptions || [], item.userData.name)}
              >
                View Prescriptions
              </button>
              <button
                className="text-green-600 underline text-xs mt-1 w-fit"
                onClick={() => {
                  setWritingPrescriptionFor(item)
                  setFormData({ diagnosis: '', medication: '', notes: '' })
                }}
              >
                Write Prescription
              </button>
            </div>

            <div>
              <p className='text-xs inline border border-primary px-2 rounded-full'>
                {item.payment ? 'Online' : 'CASH'}
              </p>
            </div>
            <p className='max-sm:hidden'>{calculateAge(item.userData.dob)}</p>
            <p>{slotDateFormat(item.slotDate)}, {item.slotTime}</p>
            <p>{currency}{item.amount}</p>
            {item.cancelled
              ? <p className='text-red-400 text-xs font-medium'>Cancelled</p>
              : item.isCompleted
                ? <p className='text-green-500 text-xs font-medium'>Completed</p>
                : <div className='flex'>
                  <img onClick={() => cancelAppointment(item._id)} className='w-10 cursor-pointer' src={assets.cancel_icon} alt="Cancel" />
                  <img onClick={() => completeAppointment(item._id)} className='w-10 cursor-pointer' src={assets.tick_icon} alt="Complete" />
                </div>
            }
          </div>
        ))}
      </div>

      {/* View Prescriptions Section */}
      {selectedPrescription && (
        <div className="mt-6 p-4 border rounded bg-gray-50">
          <h3 className="font-semibold mb-2">Prescriptions for {selectedPatientName}:</h3>
          {selectedPrescription.length > 0 ? (
            selectedPrescription.map((presc, i) => (
              <div key={i} className="mb-3 text-sm border-b pb-2">
                <p><strong>Date:</strong> {new Date(presc.date).toLocaleDateString()}</p>
                <p><strong>Diagnosis:</strong> {presc.diagnosis}</p>
                <p><strong>Medication:</strong> {presc.medication}</p>
                <p><strong>Notes:</strong> {presc.notes}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">No prescriptions available.</p>
          )}
          <button
            onClick={() => {
              setSelectedPrescription(null)
              setSelectedPatientName("")
            }}
            className="mt-2 text-red-500 text-sm underline"
          >
            Close
          </button>
        </div>
      )}

      {/* Write Prescription Form */}
      {writingPrescriptionFor && (
        <div className="mt-6 p-4 border rounded bg-gray-50">
          <h3 className="font-semibold mb-2">Write Prescription for {writingPrescriptionFor.userData.name}</h3>
          <form onSubmit={(e) => {
            e.preventDefault()
            handlePrescriptionSubmit(writingPrescriptionFor.userData._id, writingPrescriptionFor._id)
          }}>
            <div className="mb-2">
              <label className="block text-sm font-medium">Diagnosis</label>
              <input type="text" value={formData.diagnosis} onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })} className="w-full border p-2 rounded" required />
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium">Medication</label>
              <input type="text" value={formData.medication} onChange={(e) => setFormData({ ...formData, medication: e.target.value })} className="w-full border p-2 rounded" required />
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium">Notes</label>
              <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full border p-2 rounded" rows="3" />
            </div>
            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Save Prescription</button>
            <button onClick={() => setWritingPrescriptionFor(null)} type="button" className="ml-4 text-red-500">Cancel</button>
          </form>
        </div>
      )}

    </div>
  )
}

export default DoctorAppointments
