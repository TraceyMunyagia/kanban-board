import React from 'react';
import { KanbanProvider } from './context/KanbanContext';
import Board from './components/Board';
import './styles/globals.css';

export default function App() {
  return (
    <KanbanProvider>
      <Board />
    </KanbanProvider>
  );
}
