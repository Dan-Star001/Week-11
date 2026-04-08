import React, { useState } from 'react'
import './App.css'

const App = () => {
  const [contacts, setContacts] = useState([])
  
  const [inputName, setInputName] = useState('')
  const [inputPhone, setInputPhone] = useState('')
  const [searchName, setSearchName] = useState('')
  const [searchPhone, setSearchPhone] = useState('')
  const [searchResults, setSearchResults] = useState(null)

  // We use insertion sort here because it's pretty fast when we're just adding 
  // a single new contact to an already sorted list. Instead of re-sorting everything,
  // we just slide the new contact into its correct alphabetical spot.
  const insertionSort = (arr) => {
    const sorted = [...arr]
    
    // Start from the second element
    for (let i = 1; i < sorted.length; i++) {
      const key = sorted[i]
      let j = i - 1
      
      // Shift elements greater than our key to the right
      while (j >= 0 && sorted[j].name > key.name) {
        sorted[j + 1] = sorted[j]
        j--
      }
      
      // Plop our key into the empty spot
      sorted[j + 1] = key
    }
    
    return sorted
  }

  // Binary search is super efficient for names since our list is already sorted.
  // We keep cutting the list in half until we find the contact or run out of names.
  const binarySearchByName = (arr, targetName) => {
    let left = 0
    let right = arr.length - 1
    
    while (left <= right) {
      const mid = Math.floor((left + right) / 2)
      const comparison = arr[mid].name.localeCompare(targetName)
      
      if (comparison === 0) {
        // Hey, we found an exact match!
        return { contact: arr[mid], index: mid, found: true }
      } else if (comparison < 0) {
        // The target is further down the list
        left = mid + 1
      } else {
        // The target is earlier in the list
        right = mid - 1
      }
    }
    
    // Looks like that contact doesn't exist
    return { contact: null, index: -1, found: false }
  }

  // For phone numbers, we have to check every single contact (linear search).
  // Why? Because we sorted by name, not by phone number. So the numbers
  // are all mixed up. We just loop through until we spot the right digits.
  const linearSearchByPhone = (arr, targetPhone) => {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].phone === targetPhone) {
        return { contact: arr[i], index: i, found: true }
      }
    }
    return { contact: null, index: -1, found: false }
  }

  // Add a new contact to the list (maintains sorted order via Insertion Sort)
  const addContact = () => {
    const name = inputName.trim()
    const phone = inputPhone.trim()

    if (!name || !phone) {
      alert('Please enter both name and phone number')
      return
    }

    if (phone.length < 7) {
      alert('Phone number must be at least 7 digits')
      return
    }

    // Check for duplicate name
    if (contacts.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      alert('A contact with this name already exists')
      return
    }

    // Add new contact and re-sort using Insertion Sort
    const newContact = { name, phone }
    const updated = insertionSort([...contacts, newContact])
    setContacts(updated)
    
    setInputName('')
    setInputPhone('')
    setSearchResults(null)
  }

  // Search by name using Binary Search
  const handleSearchByName = () => {
    if (!searchName.trim()) {
      setSearchResults(null)
      return
    }

    const sorted = insertionSort(contacts)
    const result = binarySearchByName(sorted, searchName.trim())
    setSearchResults({ type: 'name', ...result })
  }

  // Search by phone using Linear Search
  const handleSearchByPhone = () => {
    if (!searchPhone.trim()) {
      setSearchResults(null)
      return
    }

    const result = linearSearchByPhone(contacts, searchPhone.trim())
    setSearchResults({ type: 'phone', ...result })
  }

  const deleteContact = (index) => {
    setContacts(contacts.filter((_, i) => i !== index))
    setSearchResults(null)
  }

  const handleKeyDown = (e, callback) => {
    if (e.key === 'Enter') {
      callback()
    }
  }

  // Sort contacts for display using Insertion Sort
  const displayContacts = insertionSort(contacts)

  return (
    <div className="app">
      <header>
        <h1>Contact Book</h1>
        <p>A smart little address book to show off some classic algorithms.</p>
      </header>

      <main>
        {/* ADD CONTACT SECTION */}
        <section className="card">
          <h2>New Contact</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                placeholder="e.g., Emma Watson"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, addContact)}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                placeholder="e.g., 555-0100"
                value={inputPhone}
                onChange={(e) => setInputPhone(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, addContact)}
              />
            </div>
            <button className="btn btn-primary" onClick={addContact}>
              Add Contact
            </button>
          </div>
        </section>

        {/* SEARCH BY NAME SECTION */}
        <section className="card">
          <div className="card-header">
            <h2>Find by Name</h2>
            <span className="badge badge-blue">Binary Search</span>
          </div>
          <p className="algo-note">
            Since our contacts are sorted alphabetically, we can use binary search here. It's wildly fast—even with a million contacts, it would take at most ~20 checks to find someone!
          </p>
          <div className="form-row">
            <div className="form-group flex-grow">
              <label>Whose number do you need?</label>
              <input
                type="text"
                placeholder="Type a name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, handleSearchByName)}
              />
            </div>
            <button className="btn btn-info" onClick={handleSearchByName}>
              Search
            </button>
          </div>

          {searchResults && searchResults.type === 'name' && (
            <div className="search-result">
              {searchResults.found ? (
                <>
                  <p className="result-success">Found them at position {searchResults.index + 1}!</p>
                  <div className="result-card">
                    <strong>{searchResults.contact.name}</strong>
                    <span>{searchResults.contact.phone}</span>
                  </div>
                </>
              ) : (
                <p className="result-error">Hmm, couldn't find anyone by that name.</p>
              )}
            </div>
          )}
        </section>

        {/* SEARCH BY PHONE SECTION */}
        <section className="card">
          <div className="card-header">
            <h2>🔎 Find by Phone</h2>
            <span className="badge badge-purple">Linear Search</span>
          </div>
          <p className="algo-note">
            Phone numbers aren't sorted, so we have to check every single contact one by one. It's a bit slower (O(n)), but it gets the job done when we don't have a sorted field.
          </p>
          <div className="form-row">
            <div className="form-group flex-grow">
              <label>Got a mystery number?</label>
              <input
                type="tel"
                placeholder="Type a phone number..."
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, handleSearchByPhone)}
              />
            </div>
            <button className="btn btn-info" onClick={handleSearchByPhone}>
              Search
            </button>
          </div>

          {searchResults && searchResults.type === 'phone' && (
            <div className="search-result">
              {searchResults.found ? (
                <>
                  <p className="result-success">✅ Found the owner at position {searchResults.index + 1}!</p>
                  <div className="result-card">
                    <strong>{searchResults.contact.name}</strong>
                    <span>{searchResults.contact.phone}</span>
                  </div>
                </>
              ) : (
                <p className="result-error">No one in your contacts has this number.</p>
              )}
            </div>
          )}
        </section>

        {/* CONTACTS TABLE SECTION */}
        <section className="card">
          <div className="card-header">
            <h2>📋 Your Contacts</h2>
            <span className="badge badge-green">Insertion Sort</span>
          </div>
          <p className="algo-note">
            Fun fact: Instead of re-sorting the whole list every time you add someone, we use Insertion Sort to slide new contacts right into their perfect alphabetical spot.
          </p>

          {displayContacts.length === 0 ? (
            <p className="empty-msg">Your address book is looking a little empty. Add someone above!</p>
          ) : (
            <table className="contacts-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {displayContacts.map((contact, index) => (
                  <tr key={index}>
                    <td className="table-index">{index + 1}</td>
                    <td>{contact.name}</td>
                    <td>{contact.phone}</td>
                    <td>
                      <button
                        className="btn btn-danger-small"
                        onClick={() =>
                          deleteContact(contacts.findIndex(c => c.name === contact.name && c.phone === contact.phone))
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="contact-count">Total contacts: <strong>{displayContacts.length}</strong></p>
        </section>

        {/* ALGORITHM EXPLANATION SECTION */}
        <section className="algo-explanation">
          <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#f8fafc' }}>How It Works (In Plain English)</h2>
          <div className="algo-grid">
            <div className="card algo-item">
              <h3>Sorting (Insertion Sort)</h3>
              <p><strong>What it does:</strong> Keeps your contacts perfectly alphabetical as you add them.</p>
              <p><strong>Like in real life:</strong> Imagine organizing a hand of playing cards. When you pick up a new card, you slide it right into its correct spot so your hand stays perfectly sorted.</p>
            </div>
            <div className="card algo-item">
              <h3>Searching by Name (Binary Search)</h3>
              <p><strong>What it does:</strong> Finds a name incredibly fast by cutting the list in half over and over.</p>
              <p><strong>Like in real life:</strong> Looking up a word in a dictionary. You don't read every page; you open it to the middle, see if the word comes before or after, and keep cutting the remaining pages in half until you find it.</p>
            </div>
            <div className="card algo-item">
              <h3>Searching by Phone (Linear Search)</h3>
              <p><strong>What it does:</strong> Checks every single contact one by one until it finds a match.</p>
              <p><strong>Like in real life:</strong> Going through a stack of business cards from top to bottom looking for a specific number. You just have to check every single one until you spot it.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App