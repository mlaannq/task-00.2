import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

//компонент авторизации
function Auth({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); //вход или регистрация
  const [error, setError] = useState(''); //сообщение об ошибке

  //проверка сохраненного пользователя
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      onLogin(JSON.parse(savedUser));
    }
  }, [onLogin]);

  //обработчик входа или регистрации
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(''); //сброс ошибок

    //проверка на пустые строки
    if (!username || !password) {
      setError('Введите имя и пароль');
      return;
    }

    //если пользователь зарегестирован
    if (isLogin) {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find(u => u.username === username && u.password === password);

      if (user) {
        //сохранение пользователя
        localStorage.setItem('currentUser', JSON.stringify(user));
        onLogin(user);
      } else {
        setError('Неверное имя или пароль');
      }
    } else {
      //регистрация
      const users = JSON.parse(localStorage.getItem('users') || '[]');

      //проверка пользователя
      if (users.find(u => u.username === username)) {
        setError('Пользователь с таким именем уже существует');
        return;
      }

      //создание и сохранение нового пользователя
      const newUser = { username, password };
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      onLogin(newUser);
    }
  };

  return (
    <div style={{
      maxWidth: '300px',
      margin: '50px auto',
      padding: '20px',
      border: '1px solid #ccc',
      borderRadius: '5px'
    }}>
      <h2>{isLogin ? 'Вход в игру' : 'Регистрация'}</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="Имя пользователя"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        {/*отображение ошибки если есть*/}
        {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
        <button type="submit" style={{ width: '100%', padding: '10px', marginBottom: '10px' }}>
          {isLogin ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </form>
      {/*переключение между режимами входа и регистрации*/}
      <button
        onClick={() => setIsLogin(!isLogin)}
        style={{ width: '100%', padding: '10px', background: 'transparent', border: 'none', color: '#007bff' }}
      >
        {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Есть аккаунт? Войти'}
      </button>
    </div>
  );
}

//клетки игрового поля
function Square({ value, onSquareClick }) {
  return (
    <button
      className="square"
      onClick={onSquareClick}
      style={{
        width: '80px',
        height: '80px',
        fontSize: '32px',
        fontWeight: 'bold',
        border: '2px solid #333',
        background: '#fff',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0',
        padding: '0'
      }}
    >
      {value}
    </button>
  );
}

//компонент игрового поля
function Board({ xIsNext, squares, onPlay }) {
  //обработчик клика по клетке
  function handleClick(i) {
    //если клетказанята или игра окончена не обрабатываем клик
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O'; //символ текущего игрока
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  //определение статуса игры для отображения
  let status;
  if (winner) {
    status = `Победитель: ${winner}`;
  } else {
    status = 'Следующий ход: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0'
    }}>
      <div className="status" style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>
        {status}
      </div>

      {/*игровое поле 3 на 3*/}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        border: '3px solid #333',
        borderRadius: '5px',
        overflow: 'hidden'
      }}>
        {/*1 строка игрового поля*/}
        <div style={{ display: 'flex' }}>
          <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
          <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
          <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
        </div>

        {/*2 строка игрового поля*/}
        <div style={{ display: 'flex' }}>
          <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
          <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
          <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
        </div>

        {/*3 строка игрового поля*/}
        <div style={{ display: 'flex' }}>
          <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
          <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
          <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
        </div>
      </div>
    </div>
  );
}

//компонент игры
export default function Game() {
  const [user, setUser] = useState(null); //текущий авторизованный пользователь
  const [history, setHistory] = useState([Array(9).fill(null)]); //история ходов
  const [currentMove, setCurrentMove] = useState(0); //данный ход в истории

  const xIsNext = currentMove % 2 === 0; // Определяет чей следующий ход по четности
  const currentSquares = history[currentMove]; // Текущее состояние поля

  //обработчик успешной авторизации
  const handleLogin = (userData) => {
    setUser(userData);
  };
  //обработчик выхода
  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
    setHistory([Array(9).fill(null)]); //сброс игрового поля
    setCurrentMove(0);
  };
  //обработчик хода
  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }
  //перемотка истории ходов
  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  //история списка ходов
  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Ход №' + move;
    } else {
      description = 'Начало игры';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  //если пользователь не авторизован
  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="game" style={{ display: 'flex', gap: '40px', padding: '20px' }}>
      {/*имя текущего пользователя*/}
      <div style={{ flex: '0 0 300px' }}>
        <div style={{
          background: '#f8f9fa',
          padding: '20px',
          borderRadius: '10px',
          border: '1px solid #dee2e6',
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: 0, color: '#333' }}>Игрок</h3>
          <p style={{ margin: '10px 0 0 0', color: '#666', fontSize: '18px' }}>{user.username}</p>
        </div>

        {/*кнопка выхода*/}
        <div style={{ marginBottom: '20px' }}>
          <button onClick={handleLogout} style={{
            width: '100%',
            padding: '10px',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            Выйти
          </button>
        </div>

        {/*обозначение игроков*/}
        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
          <p><strong>Игрок 1: X</strong></p>
          <p><strong>Игрок 2: O</strong></p>
        </div>
      </div>

      {/*игровое поле и история*/}
      <div style={{ flex: '1' }}>
        {/*заголовок игры*/}
        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ textAlign: 'center', color: '#333' }}>Крестики-Нолики</h1>
        </div>

        {/*игровое поле */}
        <div className="game-board" style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px' }}>
          <Board
            xIsNext={xIsNext}
            squares={currentSquares}
            onPlay={handlePlay}
          />
        </div>

        {/*история ходов*/}
        <div className="game-info" style={{ maxWidth: '400px', margin: '0 auto' }}>
          <h3 style={{ textAlign: 'center' }}>История ходов:</h3>
          <ol>{moves}</ol>
        </div>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  //выйгрошные комбинации
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  //проверка выйгрошных комбинаций
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a]; //возвращаем победителя Х или О
    }
  }
  return null;
}