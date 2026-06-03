const KEYS = {
  jobs: 'ds_jobs',
  customers: 'ds_customers',
}

function load(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const storage = {
  getJobs:      ()      => load(KEYS.jobs),
  saveJobs:     (jobs)  => save(KEYS.jobs, jobs),
  getCustomers: ()      => load(KEYS.customers),
  saveCustomers:(list)  => save(KEYS.customers, list),
}
