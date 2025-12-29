'use client'

import { useState } from 'react'
import { addClient } from './actions'

export default function ClientForm() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await addClient(formData)

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
      e.currentTarget.reset()
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-b border-gray-200 pb-6">
      <h2 className="text-lg font-medium">Add Client</h2>
      {error && <div className="text-sm text-red-600">{error}</div>}
      {success && <div className="text-sm text-green-600">Client added successfully</div>}
      
      <div>
        <input
          type="text"
          name="clientName"
          placeholder="Client name"
          required
          className="w-full border-b border-gray-300 px-2 py-2 focus:border-black focus:outline-none"
        />
      </div>
      
      <div>
        <input
          type="email"
          name="clientEmail"
          placeholder="Client email"
          required
          className="w-full border-b border-gray-300 px-2 py-2 focus:border-black focus:outline-none"
        />
      </div>
      
      <div>
        <input
          type="date"
          name="lastContactedDate"
          required
          className="w-full border-b border-gray-300 px-2 py-2 focus:border-black focus:outline-none"
        />
      </div>
      
      <div>
        <input
          type="number"
          name="followUpDays"
          placeholder="Follow-up days"
          required
          min="1"
          className="w-full border-b border-gray-300 px-2 py-2 focus:border-black focus:outline-none"
        />
      </div>
      
      <button
        type="submit"
        disabled={loading}
        className="w-full border border-black px-4 py-2 text-sm disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Add Client'}
      </button>
    </form>
  )
}

