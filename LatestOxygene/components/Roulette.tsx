import {FontAwesome} from '@expo/vector-icons';
import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Image,
  Animated,
  Easing,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import QRCodeGenerator from './RouletteQRCode';
import Text from './Text';
import {useDispatch, useSelector} from 'react-redux';
import * as spinsActions from '../redux/actions/auth/index';
import moment from 'moment';
import {Toast} from '@ant-design/react-native';
import {useTranslation} from '../hooks';
import axios from 'axios';
import {useTheme} from '../hooks';
import Button from './Button';

const Roulette = ({choice}) => {
  const probabilitiesInitial = {
    0: 0, //Phone 0%
    1: 1200, //12%
    2: 1200, // 12%
    3: 0, // Ticket 10Dt 1%
    4: 1200, // 12%
    5: 1600, // 12%
    6: 0, // Ear Phones%
    7: 1200, // 12%
    8: 1200, // 12%
    9: 0, // Ticket 5DT 3%
    10: 1200, // 12%
    11: 1200, // 12%
  };
  const [probabilities, setProbabilities] = useState(probabilitiesInitial);

  const {colors, sizes, gradients} = useTheme();
  // Calculate cumulative probabilities
  let cumulativeProbability = 0;
  const cumulativeProbabilities = {};
  for (const num in probabilities) {
    cumulativeProbability += probabilities[num];
    cumulativeProbabilities[num] = cumulativeProbability;
  }

  // Function to generate a random number based on probabilities
  function generateRandomNumber() {
    const randomValue = Math.random() * 10000; // Generate a random number between 0 and 100
    for (const num in cumulativeProbabilities) {
      if (randomValue <= cumulativeProbabilities[num]) {
        return parseInt(num); // Return the number based on its cumulative probability
      }
    }
  }

  const [number, setNumber] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const auth = useSelector((state) => state.authReducer);
  const [disable, setdisabled] = useState(false);
  const {t} = useTranslation();

  const dispatch = useDispatch();
  const [spinValue] = useState(new Animated.Value(0));
  const initialRotationAngle = (360 / 12) * number; // Initial angle to position the first color at the top

  const spin = async () => {
    try {
      Toast.loading({
        content: 'Loading...',
        duration: 0,
        mask: false,
      });
      const spinTimes = await SpinTimes();

      if (!spinTimes) {
        choice(null);
      } else {
        Toast.removeAll();

        setdisabled(true);
        const generatedNumber = generateRandomNumber();
        setNumber(number + generatedNumber - number);
        spinValue.setValue(0);
        // const soundObject = new Audio.Sound();
        // await soundObject.loadAsync(
        //   require('../assets/audio/Roulette-Wheel-Sound.mp3'),
        // );

        // // Play the loaded sound
        // await soundObject.playAsync();
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 10000, // Adjust duration as needed
          easing: Easing.out(Easing.ease), // Use Easing.out to slow down towards the end
          useNativeDriver: true,
        }).start();
        const colors = [
          {color: '#FF69B4', value: 'Télephone'}, // Pink
          {color: '#ffca4f', value: 0}, // Red
          {color: '#ac0003', value: 0}, // Orange
          {color: '#FFFF00', value: '10 Dt Orange'}, // Yellow
          {color: '#ac0003', value: 0}, // White (replacing Black)
          {color: '#ffca4f', value: 0}, // Green
          {color: '#00FFFF', value: 'HeadPhones'}, // Sky Blue
          {color: '#ffca4f', value: 0}, // Red
          {color: '#ac0003', value: 0}, // Violet
          {color: '#FF69B4', value: '5 Dt Orange'}, // Pink
          {color: '#ac0003', value: 0}, // Red
          {color: '#ffca4f', value: 0}, // Orange
        ];

        const sumIndex = (number + generatedNumber - number) % colors.length;
        const selectedColor = colors[sumIndex];
        console.log(selectedColor.value);

        const timer = setTimeout(() => {
          setdisabled(false);

          if (selectedColor.value !== 0) {
            setCongrats(true);
            QRcode(selectedColor.value);
          } else {
            if (auth.user.rouletteTries <= 1) {
              setTimeout(() => {
                Animated.timing(fadeAnim, {
                  toValue: 1,
                  duration: 1000, // Duration of the fade-in effect
                  useNativeDriver: true,
                }).start();
              }, 2000); // 2-second delay
            }
            Toast.info({
              content: (
                <View>
                  <Text
                    marginBottom={10}
                    color={selectedColor.color}
                    center
                    marginHorizontal={20}
                    semibold>
                    {t('games.failedTitle')}
                  </Text>
                  {auth.user.rouletteTries > 1 ? (
                    <Text
                      color={selectedColor.color}
                      center
                      marginHorizontal={20}
                      semibold>
                      {t('games.failedText1')}
                    </Text>
                  ) : (
                    <Text
                      color={selectedColor.color}
                      center
                      marginHorizontal={20}
                      semibold>
                      {t('games.failedText2')}
                    </Text>
                  )}
                  <Text color={selectedColor.color} center marginTop={10}>
                    <FontAwesome name="smile-o" size={20} />
                  </Text>
                </View>
              ),
              mask: false,
              duration: 3,
            });
          }
        }, 10000);

        // Cleanup the timer if the component is unmounted before the timer completes
        return () => clearTimeout(timer);
      }
    } catch (error) {
      console.error('Failed to load sound', error);
    }
  };

  const spinAnimation = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', 7200 + initialRotationAngle + 'deg'],
  });

  const [token, setToken] = useState('');
  const [offline, setOffline] = useState(false);

  const [congrats, setCongrats] = useState(false);

  const SpinTimes = async () => {
    if (
      !(
        auth.user.rouletteTries <= 0 &&
        auth.spinsDate === moment().format('DD/MM/YYYY')
      )
    ) {
      const spinTimes = await dispatch(spinsActions.spin({_id: auth.user._id}));

      return spinTimes;
    }
  };

  const getDataFromApi = () => {
    const apiUrl =
      'https://7qhcbncwbj.execute-api.us-east-1.amazonaws.com/dev/oxygenefm/games/roulette';

    return axios
      .get(apiUrl)
      .then((response) => {
        console.log('Response from server:', response.data);

        // Assuming the structure is like {"entries":[{"_id": ...,"numberOfTries": 1, ...}]}
        const entries = response.data.entries;
        if (entries && entries.length > 0) {
          const numberOfTries = entries[0].numberOfTries; // Get the numberOfTries from the first entry
          console.log('Number of Tries:', numberOfTries);
          if (numberOfTries > 0) {
            const probabilities = {
              0: 0, //Phone 0%
              1: 1200, //12%
              2: 1200, // 12%
              3: 0, // Ticket 10Dt 1%
              4: 1200, // 12%
              5: 1400, // 12%
              6: 200, // Ear Phones%
              7: 1200, // 12%
              8: 1200, // 12%
              9: 0, // Ticket 5DT 3%
              10: 1200, // 12%
              11: 1200, // 12%
            };
            setProbabilities(probabilities);
          }
          return numberOfTries;
        } else {
          console.log('No entries found');
          return null;
        }
      })
      .catch((error) => {
        console.log('Error getting data from API:', error);
        throw error;
      });
  };

  const sendDataToApi = (data) => {
    const apiUrl =
      'https://7qhcbncwbj.execute-api.us-east-1.amazonaws.com/dev/oxygenefm/auth/user/qrcode';
    return axios
      .post(apiUrl, data)
      .then((response) => {
        console.log('Response from server:', response.data);
        const newToken = response.data;
        setToken(newToken);
        return response.data;
      })
      .catch((error) => {
        console.log('Error sending POST request:', error);
        choice(null);
        throw error;
      });
  };

  const QRcode = async (value) => {
    sendDataToApi({
      date: new Date(),
      prize: value,
      email: auth.user.email,
      name: auth.user.name,
      telephone: auth.user.telephone,
    });

    const timer = setTimeout(() => {
      setCongrats(false);
    }, 5500);

    return () => clearTimeout(timer);
  };

  const fadeAnim = useRef(new Animated.Value(0)).current; // Initial opacity is 0
  useEffect(() => {
    getDataFromApi();
    if (auth.user.rouletteTries <= 0) setOffline(true);
  }, []);

  useEffect(() => {
    if (auth.user.rouletteTries <= 0) {
      const calculateCountdown = () => {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        const difference = tomorrow - now;
        return Math.max(0, difference);
      };

      const interval = setInterval(() => {
        setCountdown(calculateCountdown());
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [auth.user.rouletteTries]);

  const renderCountdown = () => {
    const hours = Math.floor(countdown / (1000 * 60 * 60));
    const minutes = Math.floor((countdown % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((countdown % (1000 * 60)) / 1000);
    return `${hours}h: ${minutes}m: ${seconds}s`;
  };

  return (
    <View style={styles.container}>
      {token && <QRCodeGenerator token={token} />}

      {token === '' && (
        <>
          <Text size={13} bold marginTop={'-6%'}>
            {t('games.rouletteSpinsText1')}
            {auth.user.rouletteTries} {t('games.rouletteSpinsText2')}
          </Text>
          <View style={styles.container}>
            <View style={styles.imageContainer}>
              <Animated.Image
                source={require('../assets/images/WheeltestCopyHeadPhones.png')}
                style={[styles.image, {transform: [{rotate: spinAnimation}]}]}
              />
              {auth.user.rouletteTries > 0 && (
                <Image
                  source={require('../assets/images/IconWheel.png')}
                  style={styles.icon}
                />
              )}
            </View>
            <Animated.Image
              source={require('../assets/images/Cloth.png')}
              style={[styles.imageHiden, {opacity: fadeAnim}]}
            />
            {offline && (
              <Image
                source={require('../assets/images/WheelOffline.png')}
                style={styles.imageOffline}
              />
            )}
          </View>

          {auth.user.rouletteTries > 0 ? (
            <Button
              height={55}
              radius={sizes.m}
              marginHorizontal={sizes.s}
              style={styles.spinButton}
              disabled={disable || auth.user.rouletteTries <= 0}
              onPress={() => spin()}
              gradient={gradients.primary}>
              <Text marginHorizontal={sizes.m} white bold h5>
                {t('games.rouletteButton') + ' '}
                <FontAwesome name="spinner" size={17} />
              </Text>
            </Button>
          ) : countdown === 0 ? (
            <ActivityIndicator color="#00FFFF" style={{marginTop: 20}} />
          ) : (
            <>
              <Text bold marginTop={20}>
                {t('games.rouletteNextTry')}
              </Text>
              <Text bold h4 color={colors.primary}>
                {renderCountdown()}
              </Text>
            </>
          )}

          <Text center semibold marginTop={'10%'} size={12}>
            <FontAwesome name="info-circle" />
            {' ' + t('games.rouletteMessage')}
          </Text>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 5,
    marginHorizontal: 5,
  },
  image: {
    width: 260,
    height: 260,
  },
  imageHiden: {
    position: 'absolute',
    width: 400,
    top: '-1.7%',
    height: 280,
  },
  imageOffline: {
    position: 'absolute',
    width: 360,
    top: '-1.7%',
    height: 310,
  },
  spinButton: {
    marginTop: 10,
    paddingVertical: 10,
  },
  imageContainer: {
    position: 'relative', // To make sure the icon is positioned relative to this container
  },
  icon: {
    position: 'absolute',
    top: '10.4%', // Adjust based on where you want it inside the image
    left: '38.2%', // Adjust based on where you want it inside the image
    width: 15,
    height: 15,
    transform: [{translateX: -7.5}, {translateY: -7.5}], // To center the icon if needed
  },
});

export default Roulette;
