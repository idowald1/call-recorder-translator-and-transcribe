
import React from 'react';

const ContactsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m-7.5-2.962A3.375 3.375 0 0 1 9 12.75a3.375 3.375 0 0 1 3.375-3.375 3.375 3.375 0 0 1 3.375 3.375 3.375 3.375 0 0 1-3.375 3.375Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75a8.966 8.966 0 0 1 8.243 5.492 9.046 9.046 0 0 1-.478 9.496M3.75 12a8.966 8.966 0 0 1 5.492-8.243 9.046 9.046 0 0 1 9.496.478" />
    </svg>
);

export default ContactsIcon;