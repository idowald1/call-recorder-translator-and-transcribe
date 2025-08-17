
import React from 'react';
import { NavFunction, Screen } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import CheckIcon from '../../components/icons/CheckIcon';

interface SubscriptionScreenProps {
  onNavigate: NavFunction;
}

const PlanFeature: React.FC<{ text: string }> = ({ text }) => (
    <li className="flex items-center space-x-3">
        <CheckIcon className="w-5 h-5 text-text-secondary flex-shrink-0" />
        <span className="text-text-secondary">{text}</span>
    </li>
);

const PlanCard: React.FC<{
    name: string;
    price: string;
    isFeatured: boolean;
    features: string[];
    onChoose: () => void;
}> = ({ name, price, isFeatured, features, onChoose }) => (
    <div className={`bg-surface rounded-xl p-6 border-2 ${isFeatured ? 'border-primary-start' : 'border-surface'} relative`}>
        {isFeatured && <div className="absolute top-4 right-4 bg-primary-gradient text-primary-text text-xs font-bold px-3 py-1 rounded-full" style={{background: 'var(--primary-gradient)'}}>Best Value</div>}
        <h3 className="text-lg font-bold">{name}</h3>
        <p className="text-4xl font-extrabold my-2">{price} <span className="text-lg font-normal text-text-secondary">/mo</span></p>
        <button 
            onClick={onChoose}
            className={`w-full font-bold py-3 rounded-lg mb-4 transition-opacity ${isFeatured ? 'text-primary-text hover:opacity-90' : 'bg-border hover:bg-border/70'}`}
            style={isFeatured ? {background: 'var(--primary-gradient)'} : {}}
        >
            Choose {name}
        </button>
        <ul className="space-y-2">
            {features.map(f => <PlanFeature key={f} text={f} />)}
        </ul>
    </div>
);


const SubscriptionScreen: React.FC<SubscriptionScreenProps> = ({ onNavigate }) => {

  const handleChoosePlan = (planName: string) => {
    alert(`Thank you for choosing the ${planName} plan! Your subscription is now active.`);
    onNavigate(Screen.Settings);
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto">
        <header className="flex items-center p-4 sticky top-0 bg-background z-10">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1">Subscription</h1>
            <div className="w-6"></div>
        </header>

        <div className="p-4 space-y-6">
            <h2 className="text-2xl font-bold text-center">Choose Your Plan</h2>
            
            <PlanCard 
                name="Basic"
                price="$9.99"
                isFeatured={false}
                features={["Unlimited recordings", "AI transcription", "Standard AI summary", "1GB storage"]}
                onChoose={() => handleChoosePlan('Basic')}
            />

            <PlanCard 
                name="Premium"
                price="$19.99"
                isFeatured={true}
                features={["All Basic features", "Advanced AI summary", "Action item detection", "Priority support", "10GB storage"]}
                onChoose={() => handleChoosePlan('Premium')}
            />

            <div className="text-text-secondary text-xs mt-6 text-center">
                <p>Payments are handled securely. You can manage your subscription in your account settings.</p>
                <button className="w-full bg-surface font-bold py-3 rounded-lg mt-6 hover:bg-border">Restore Purchase</button>
            </div>
        </div>
    </div>
  );
};

export default SubscriptionScreen;