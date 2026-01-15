import './Loulou.css';
import loulouImg from '../../assets/loulou.png';

interface LoulouProps {
  message: string;
  mood?: 'happy' | 'thinking' | 'waving';
}

export const Loulou = ({ message, mood = 'happy' }: LoulouProps) => {
  return (
    <div className="loulou-container">
      <div className={`loulou-avatar ${mood}`}>
        <img src={loulouImg} alt="Loulou" className="loulou-image" />
      </div>

      <div className="loulou-bubble">
        <p className="loulou-message">{message}</p>
        <div className="bubble-tail" />
      </div>
    </div>
  );
};
