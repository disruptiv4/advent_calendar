// Añade rutas relativas a photo, animation y un texto personal a message.
const memories = Array.from({ length: 24 }, (_, i) => ({
  title: 'Recuerdo del ' + (i + 1) + ' de diciembre',
  message: '', photo: '', alt: '',
  animation: ['love line art.svg', 'Bird pair love and flying sky.svg', 'Teddy Bear.svg', 'Cat feeling love emotionsexpression. Emojisticker animation.svg', 'Gift Box Lottie Animation.svg'][i % 5]
}));
