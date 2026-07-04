import React, {useState, useEffect} from 'react';
import moment from 'moment';
import Text from './Text';

const CountdownTimer = ({storedDate}) => {
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    // Calculate the date that is 14 days from the stored date
    const endDate = moment(storedDate, 'DD/MM/YYYY').add(3, 'days');

    // Calculate the duration between the end date and today's date
    const duration = moment.duration(endDate.diff(moment()));

    // Format the duration as a countdown (HH:mm:ss)
    const formattedCountdown = `${duration.days()}j : ${duration.hours()}h : ${duration.minutes()}m : ${duration.seconds()}sec`;

    // Update the state with the formatted countdown
    setCountdown(formattedCountdown);

    // Update the countdown every second
    const interval = setInterval(() => {
      const updatedDuration = moment.duration(endDate.diff(moment()));
      const updatedFormattedCountdown = `${updatedDuration.days()}j : ${updatedDuration.hours()}h : ${updatedDuration.minutes()}m : ${updatedDuration.seconds()}sec`;
      setCountdown(updatedFormattedCountdown);
    }, 1000);

    // Clear the interval when component unmounts
    return () => clearInterval(interval);
  }, [storedDate]);

  return (
    <Text center h4>
      {countdown}
    </Text>
  );
};

export default CountdownTimer;
