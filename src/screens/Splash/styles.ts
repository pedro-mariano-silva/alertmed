import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E53935',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  logoContainer: {
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  elipse: {
    position: 'absolute',
    width: 280,
    height: 280,
  },

  logo: {
    width: '90%',
    height: 220,
  },

  subtitle: {
    color: '#ffffff',
    fontSize: 25,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
    marginTop: 8,
  },

  subtitle2: {
    position: 'absolute',
    bottom: 40,
    color: '#ffffff',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
});

export default styles;