import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCcl_FIDiHaZIQKZpT-rMUaQq0lmknkjmw",
  authDomain: "voxyo-8cc2c.firebaseapp.com",
  projectId: "voxyo-8cc2c",
  storageBucket: "voxyo-8cc2c.firebasestorage.app",
  messagingSenderId: "914232038057",
  appId: "1:914232038057:web:71cc530b48a3edf5a4cfb8",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const barbershopId = 'test-barbershop-001';

const barbershop = {
  id: barbershopId,
  nome: 'BarberKing Lisboa',
  logo: null,
  imagemCapa: null,
  morada: 'Rua Augusta 42, 1100-053 Lisboa',
  latitude: 38.7104,
  longitude: -9.1368,
  telefone: '+351 912 345 678',
  email: 'info@barberking.pt',
  descricao: 'A melhor barbearia de Lisboa. Cortes classicos e modernos desde 2018.',
  avaliacao: 4.8,
  totalAvaliacoes: 127,
  totalCarimbos: 7,
  premio: 'Corte de cabelo gratis',
  horario: {
    segunda: { aberto: true, abertura: '09:00', fecho: '19:00' },
    terca: { aberto: true, abertura: '09:00', fecho: '19:00' },
    quarta: { aberto: true, abertura: '09:00', fecho: '19:00' },
    quinta: { aberto: true, abertura: '09:00', fecho: '19:00' },
    sexta: { aberto: true, abertura: '09:00', fecho: '20:00' },
    sabado: { aberto: true, abertura: '10:00', fecho: '18:00' },
    domingo: { aberto: false, abertura: '', fecho: '' },
  },
  servicos: [
    { id: 's1', nome: 'Corte de Cabelo', preco: 15, descricao: 'Corte classico ou moderno' },
    { id: 's2', nome: 'Barba', preco: 10, descricao: 'Aparar e modelar a barba' },
    { id: 's3', nome: 'Corte + Barba', preco: 22, descricao: 'Combo completo' },
  ],
  cardDesign: {
    corFundo: '#1A1A2E',
    imagemFundo: null,
    posicaoLogo: 'top-left',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

try {
  await setDoc(doc(db, 'barbershops', barbershopId), barbershop);
  console.log('Barbearia criada com sucesso!');
  console.log('');
  console.log('QR Code data (copia este texto para um gerador de QR code):');
  console.log('');
  const qrData = JSON.stringify({ type: 'barbershop', id: barbershopId, app: 'voxyo-agency' });
  console.log(qrData);
  console.log('');
  console.log('Vai a: https://www.qr-code-generator.com/ e cola o texto acima para gerar o QR code.');
  process.exit(0);
} catch (error) {
  console.error('Erro:', error.message);
  process.exit(1);
}
