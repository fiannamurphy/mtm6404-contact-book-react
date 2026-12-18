
import { useState, useEffect } from 'react'
import {
  Routes,
  Route,
  Link,
  useParams,
  useNavigate
} from 'react-router-dom'

import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore'

import db from './db.js'
import './App.css'


// Contact list and search
function ContactList() {
  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function getContacts() {
      try {
        const snapshot = await getDocs(collection(db, 'contacts'))

        const contactList = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id
        }))

        // Sort contacts alphabetically by last name
        contactList.sort((a, b) =>
          a.lastName.localeCompare(b.lastName)
        )

        setContacts(contactList)
      } catch (error) {
        setError('Unable to load contacts.')
      }

      setLoading(false)
    }

    getContacts()
  }, [])

  // Filter contacts by first and last name
  const filteredContacts = contacts.filter((contact) =>
    `${contact.firstName} ${contact.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  )

  return (
    <section className="panel">
      <h2>My Contacts</h2>

      <input
        className="search"
        type="search"
        placeholder="Search contacts..."
        aria-label="Search contacts"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading && <p>Loading contacts...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <p className="contact-count">
          {filteredContacts.length} contact(s)
        </p>
      )}

      {!loading && !error && filteredContacts.length === 0 && (
        <p>No contacts found.</p>
      )}

      <ul className="contact-list">
        {filteredContacts.map((contact) => (
          <li key={contact.id}>
            <Link
              className="contact-item"
              to={`/contacts/${contact.id}`}
            >
              <span className="avatar">
                {contact.firstName.charAt(0)}
                {contact.lastName.charAt(0)}
              </span>

              <div>
                <strong>
                  {contact.firstName} {contact.lastName}
                </strong>
                <p>{contact.email}</p>
              </div>

              <span className="arrow">&rsaquo;</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}


// Contact details and delete
function ContactDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [contact, setContact] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function getContact() {
      setLoading(true)
      setError('')
      setContact(null)

      try {
        const snapshot = await getDoc(doc(db, 'contacts', id))

        if (snapshot.exists()) {
          setContact(snapshot.data())
        } else {
          setError('Contact not found.')
        }
      } catch (error) {
        setError('Unable to load contact.')
      }

      setLoading(false)
    }

    getContact()
  }, [id])

  // Delete contact from Firestore
  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this contact?'
    )

    if (confirmed) {
      try {
        await deleteDoc(doc(db, 'contacts', id))
        navigate('/')
      } catch (error) {
        setError('Unable to delete contact.')
      }
    }
  }

  if (loading) {
    return <p>Loading contact...</p>
  }

  if (!contact) {
    return (
      <section className="panel">
        <p>{error}</p>
        <Link to="/">Back to contacts</Link>
      </section>
    )
  }

  return (
    <section className="panel">
      <Link className="back-link" to="/">
        &larr; Back to contacts
      </Link>

      <div className="details-header">
        <span className="avatar large-avatar">
          {contact.firstName.charAt(0)}
          {contact.lastName.charAt(0)}
        </span>

        <h2>
          {contact.firstName} {contact.lastName}
        </h2>
      </div>

      <div className="details">
        <p>
          <strong>First Name:</strong> {contact.firstName}
        </p>

        <p>
          <strong>Last Name:</strong> {contact.lastName}
        </p>

        <p>
          <strong>Email:</strong>{' '}
          <a href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </p>

        <p>
          <strong>Phone:</strong> {contact.phone || 'Not provided'}
        </p>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <Link
          className="button"
          to={`/contacts/${id}/edit`}
        >
          Edit Contact
        </Link>

        <button
          className="delete-button"
          onClick={handleDelete}
        >
          Delete Contact
        </button>
      </div>
    </section>
  )
}


// Add a new contact
function AddContact() {
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('Please complete all required fields.')
      return
    }

    try {
      const newContact = await addDoc(
        collection(db, 'contacts'),
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim()
        }
      )

      navigate(`/contacts/${newContact.id}`)
    } catch (error) {
      setError('Unable to add contact.')
    }
  }

  return (
    <section className="panel">
      <h2>Add Contact</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="firstName">First Name</label>
        <input
          id="firstName"
          type="text"
          value={firstName}
          onChange={(event) => setFirstName(event.target.value)}
          required
        />

        <label htmlFor="lastName">Last Name</label>
        <input
          id="lastName"
          type="text"
          value={lastName}
          onChange={(event) => setLastName(event.target.value)}
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="phone">Phone (Optional)</label>
        <input
          id="phone"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="submit">Save Contact</button>
          <Link className="cancel-button" to="/">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  )
}


// Edit an existing contact
function EditContact() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(true)
  const [found, setFound] = useState(false)
  const [error, setError] = useState('')

  // Load the existing contact information
  useEffect(() => {
    async function getContact() {
      setLoading(true)
      setFound(false)
      setError('')

      try {
        const snapshot = await getDoc(doc(db, 'contacts', id))

        if (snapshot.exists()) {
          const contact = snapshot.data()

          setFirstName(contact.firstName)
          setLastName(contact.lastName)
          setEmail(contact.email)
          setPhone(contact.phone || '')
          setFound(true)
        } else {
          setError('Contact not found.')
        }
      } catch (error) {
        setError('Unable to load contact.')
      }

      setLoading(false)
    }

    getContact()
  }, [id])

  // Update contact in Firestore
  async function handleSubmit(event) {
    event.preventDefault()

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('Please complete all required fields.')
      return
    }

    try {
      await updateDoc(doc(db, 'contacts', id), {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim()
      })

      navigate(`/contacts/${id}`)
    } catch (error) {
      setError('Unable to update contact.')
    }
  }

  if (loading) {
    return <p>Loading contact...</p>
  }

  if (!found) {
    return (
      <section className="panel">
        <p>{error}</p>
        <Link to="/">Back to contacts</Link>
      </section>
    )
  }

  return (
    <section className="panel">
      <h2>Edit Contact</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="firstName">First Name</label>
        <input
          id="firstName"
          type="text"
          value={firstName}
          onChange={(event) => setFirstName(event.target.value)}
          required
        />

        <label htmlFor="lastName">Last Name</label>
        <input
          id="lastName"
          type="text"
          value={lastName}
          onChange={(event) => setLastName(event.target.value)}
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="phone">Phone (Optional)</label>
        <input
          id="phone"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="submit">Save Changes</button>

          <Link
            className="cancel-button"
            to={`/contacts/${id}`}
          >
            Cancel
          </Link>
        </div>
      </form>
    </section>
  )
}


// Main application and navigation
function App() {
  return (
    <div className="app">
      <header>
        <h1>Contact Book</h1>

        <nav>
          <Link to="/">Contacts</Link>
          <Link className="add-button" to="/add">
            + Add Contact
          </Link>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<ContactList />} />

          <Route
            path="/contacts/:id"
            element={<ContactDetails />}
          />

          <Route
            path="/add"
            element={<AddContact />}
          />

          <Route
            path="/contacts/:id/edit"
            element={<EditContact />}
          />

          <Route
            path="*"
            element={
              <section className="panel">
                <h2>Page not found</h2>
                <Link to="/">Back to contacts</Link>
              </section>
            }
          />
        </Routes>
      </main>

      <footer>
        <p>Contact Book | MTM6404</p>
      </footer>
    </div>
  )
}

export default App
