import { createContext, useContext, useState, useEffect } from 'react'
import { storage } from '../utils/storage'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [jobs,      setJobs]      = useState(() => storage.getJobs())
  const [customers, setCustomers] = useState(() => storage.getCustomers())

  useEffect(() => storage.saveJobs(jobs),           [jobs])
  useEffect(() => storage.saveCustomers(customers), [customers])

  function addJob(job) {
    const newJob = {
      ...job,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: 'upcoming',
    }
    setJobs(prev => [...prev, newJob])
    return newJob
  }

  function updateJob(id, updates) {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, ...updates } : j))
  }

  function deleteJob(id) {
    setJobs(prev => prev.filter(j => j.id !== id))
  }

  function upsertCustomer(name) {
    const existing = customers.find(c => c.name.toLowerCase() === name.toLowerCase())
    if (existing) return existing
    const nc = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() }
    setCustomers(prev => [...prev, nc])
    return nc
  }

  function getEarnings() {
    const completed = jobs.filter(j => j.status === 'completed')
    const total = completed.reduce((s, j) => s + (parseFloat(j.price) || 0), 0)
    return { total, perPartner: total / 3, completed }
  }

  return (
    <AppContext.Provider value={{ jobs, customers, addJob, updateJob, deleteJob, upsertCustomer, getEarnings }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
