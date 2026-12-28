import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logo: {
    width: 360,
    height: 200,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 16,
  },
  subTitle: {
    width: '100%',
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 12,
  },
  spamText: {
    width: '100%',
    fontSize: 14,
    color: '#777777',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  check: {
    width: 72,
    height: 72,
    marginBottom: 40,
  },
  buttonVoltarLogin: {
    width: '75%',
    height: 48,
    backgroundColor: '#DC3545',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});