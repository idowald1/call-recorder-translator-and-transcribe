
import React, { useState, useMemo } from 'react';
import { NavFunction, Screen, Contact } from '../types';
import SearchIcon from '../components/icons/SearchIcon';
import ArrowLeftIcon from '../components/icons/ArrowLeftIcon';

interface ContactsScreenProps {
  onNavigate: NavFunction;
  contacts: Contact[];
}

const ContactItem: React.FC<{ contact: Contact; onClick: () => void }> = ({ contact, onClick }) => (
    <div onClick={onClick} className="flex items-center space-x-4 p-4 cursor-pointer hover:bg-base-200 rounded-lg">
        <img src={contact.avatar_url} alt={contact.name} className="w-12 h-12 rounded-full" />
        <div className="flex-1">
            <p className="font-semibold text-text-primary">{contact.name}</p>
            <p className="text-text-secondary text-sm">{contact.phone_type} &middot; {contact.location}</p>
        </div>
    </div>
);

const ContactsScreen: React.FC<ContactsScreenProps> = ({ onNavigate, contacts }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const groupedContacts = useMemo(() => {
    return filteredContacts.reduce((acc, contact) => {
        const firstLetter = contact.name[0].toUpperCase();
        if (!acc[firstLetter]) {
            acc[firstLetter] = [];
        }
        acc[firstLetter].push(contact);
        return acc;
    }, {} as Record<string, Contact[]>);
  }, [filteredContacts]);

  const sortedGroups = Object.keys(groupedContacts).sort();

  const handleContactSelect = (contactId: string) => {
    onNavigate(Screen.CallInProgress, { contactId });
  };

  return (
    <div className="p-4 h-full flex flex-col bg-background">
       <header className="flex items-center mb-6">
            <button onClick={() => onNavigate(Screen.CallHistory)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-center flex-1">Contacts</h1>
            <div className="w-6"></div>
        </header>
      
      <div className="relative mb-6">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
        <input
          type="text"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-base-200 border border-base-300 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex-1 overflow-y-auto -mr-4 pr-4">
        {sortedGroups.length > 0 ? (
            sortedGroups.map(letter => (
                <div key={letter}>
                    <h2 className="text-lg font-semibold text-primary px-4 mt-4 mb-2">{letter}</h2>
                    {groupedContacts[letter].map(contact => (
                        <ContactItem key={contact.id} contact={contact} onClick={() => handleContactSelect(contact.id)} />
                    ))}
                </div>
            ))
        ) : (
             <div className="text-center text-text-secondary mt-16">
                <p>No contacts found.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default ContactsScreen;