import React, {useState, useRef, useEffect} from 'react';
import {View, StyleSheet, TouchableOpacity, Linking} from 'react-native';
import {WebView} from 'react-native-webview';
import {useData, useTheme, useTranslation} from '../hooks';
import Select from '../components/MapSelect';
import * as Location from 'expo-location';
import {MaterialIcons} from '@expo/vector-icons'; // For zoom icons
import {Image, Text} from '../components';
import TruncatedText from '../components/CutText';

const MapScreen = () => {
  const {announcers} = useData();
  const {t} = useTranslation();

  const {colors} = useTheme();
  const [selectedMarkerId, setSelectedMarkerId] = useState<number | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [distance, setDistance] = useState<string | null>(null);
  const webViewRef = useRef<any>(null);

  const getLocationAndSend = async () => {
    try {
      const {status} = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const {latitude, longitude} = location.coords;
      setUserLocation({latitude, longitude});
      webViewRef.current?.injectJavaScript(`addUserMarker(${latitude}, ${longitude})`);
    } catch (error) {
      console.log('Map Error: ', error);
    }
  };

  useEffect(() => {
    getLocationAndSend();
  }, []);

  const generateMarkers = () => {
    return announcers
      .map((announcer) => {
        const {id, latitude, longitude, image, name, title, gps} = announcer;
        return `
        var icon = L.divIcon({
          className: 'custom-marker',
          html: '<img src="${image}" width="100" height="100" style="border-radius: 50%;">',
          iconSize: [100, 100],
        });
        var marker = L.marker([${latitude}, ${longitude}], { icon: icon }).addTo(map);
        marker.bindPopup('${name}');
        marker.on('click', function(e) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'markerClicked', id: '${id}', latitude: ${latitude}, name:'${name}', gps:'${gps}', longitude: ${longitude}}));
          map.setView([${latitude}, ${longitude}], 18); // Zoom in significantly when clicked
        });
      `;
      })
      .join('');
  };

  const handleMarkerSelect = (value: number | null) => {
    setSelectedMarkerId(value);
    if (value !== null) {
      const marker = announcers.find((announcer) => announcer.id === value);
      console.log(value);
      if (marker) {
        setSelectedMarker(marker);
        const {latitude, longitude} = marker;
        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
          return;
        }
        webViewRef.current?.injectJavaScript(`moveMapView(${latitude}, ${longitude}, 14)`);
        if (userLocation) {
          const distance = calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            latitude,
            longitude,
          );
          setDistance(distance);
        }
      } else {
        const marker = announcers[value];
        if (marker) {
          setSelectedMarker(marker);
          const {latitude, longitude} = marker;
          if (typeof latitude !== 'number' || typeof longitude !== 'number') {
            return;
          }
          webViewRef.current?.injectJavaScript(`moveMapView(${latitude}, ${longitude}, 14)`);
          if (userLocation) {
            const distance = calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              latitude,
              longitude,
            );
            setDistance(distance);
          }
        }
      }
    }
  };

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    return distance.toFixed(2); // Return distance with 2 decimal places
  };

  const options = announcers.map((announcer) => ({
    label: announcer.name || '',
    value: announcer.id,
  }));

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        style={styles.map}
        originWhitelist={['*']}
        source={{
          html: `
            <html>
              <head>
                <link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css" />
                <style>
                  .custom-marker {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                  }
                </style>
              </head>
              <body>
                <div id="map" style="width: 100%; height: 100%;"></div>
                <script src="https://unpkg.com/leaflet@1.7.1/dist/leaflet.js"></script>
                <script>
                  var map = L.map("map").setView([37.0479, 10.0708], 11);
                  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    maxZoom: 18,
                    attribution: "© OpenStreetMap contributors"
                  }).addTo(map);
                  
                  function moveMapView(latitude, longitude, zoom) {
                    map.setView([latitude, longitude], zoom);
                  }

                  function addUserMarker(latitude, longitude) {
                    var userIcon = L.icon({
                      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
                      iconSize: [50, 82], // Change size to make it larger
                      iconAnchor: [25, 82], // Adjust the anchor point
                      popupAnchor: [0, -82], // Adjust popup location
                    });
                    var userMarker = L.marker([latitude, longitude], { icon: userIcon }).addTo(map)
                      .bindPopup('${t('map.youAreHere')}');
                    userMarker.on('click', function(e) {
                      map.setView([latitude, longitude], 18); // Zoom in significantly when clicked
                    });
                  }

                  ${generateMarkers()}
                  
                  window.ReactNativeWebView.postMessage('ready');
                </script>
              </body>
            </html>
          `,
        }}
        onMessage={(event) => {
          const message = event.nativeEvent.data;
          if (message === 'ready') {
            if (userLocation) {
              webViewRef.current?.injectJavaScript(`addUserMarker(${userLocation.latitude}, ${userLocation.longitude})`);
            }
          } else {
            const parsedMessage = JSON.parse(message);
            if (parsedMessage.type === 'markerClicked') {
              console.log(parsedMessage);
              handleMarkerSelect(parsedMessage.id);
              setSelectedMarkerId(parsedMessage.id);
              if (userLocation) {
                const distance = calculateDistance(
                  userLocation.latitude,
                  userLocation.longitude,
                  parsedMessage.latitude,
                  parsedMessage.longitude,
                );
                setDistance(distance);
              }
            }
          }
        }}
      />
      <Select
        label={t('map.selectAdvertiser')}
        options={options}
        selectedValue={selectedMarkerId}
        onValueChange={handleMarkerSelect}
        style={{...styles.select, backgroundColor: colors.card} as any}
      />
      {selectedMarker && (
        <View
          style={[styles.selectedMarkerInfo, {backgroundColor: colors.card}]}>
          <View style={styles.markerDetails}>
            <Image
              source={{uri: selectedMarker.image}}
              style={styles.markerImage}></Image>
            <Text style={{maxWidth: 200}} bold marginHorizontal={15}>
              {selectedMarker.name}
            </Text>
            <TouchableOpacity
              style={styles.googleMapsIcon}
              onPress={() => {
                const url = `https://www.google.com/maps/search/?api=1&query=${selectedMarker.latitude},${selectedMarker.longitude}`;
                Linking.openURL(url);
              }}>
              <MaterialIcons name="location-on" size={24} color="black" />
            </TouchableOpacity>
          </View>

          <View style={{maxWidth: 200}}>
            <TruncatedText text={selectedMarker.title} maxLength={70} />
          </View>
          <Text>{t('map.distanceToSelected', {distance: distance || '0.00'})} km</Text>
        </View>
      )}

      <View style={styles.zoomControls}>
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => webViewRef.current?.injectJavaScript('map.zoomIn()')}>
          <MaterialIcons name="zoom-in" size={24} color="black" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => webViewRef.current?.injectJavaScript('map.zoomOut()')}>
          <MaterialIcons name="zoom-out" size={24} color="black" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => {
            if (userLocation) {
              webViewRef.current?.injectJavaScript(`moveMapView(${userLocation.latitude}, ${userLocation.longitude}, 14)`);
            }
          }}>
          <MaterialIcons name="my-location" size={24} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  select: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    width: '50%',
    borderRadius: 10,
    padding: 10,
  },
  selectedMarkerInfo: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    padding: 10,
    borderRadius: 10,
  },
  markerDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  markerImage: {
    width: 35,
    height: 35,
    borderRadius: 20,
    marginBottom: 10,
  },
  googleMapsIcon: {
    padding: 5,
    backgroundColor: '#ddd',
    borderRadius: 50,
  },
  zoomControls: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 5,
    padding: 5,
  },
  zoomButton: {
    margin: 5,
  },
});

export default MapScreen;
