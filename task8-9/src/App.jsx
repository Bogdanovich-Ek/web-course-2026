import { useTodoController } from './controller/useTodoController.js';
import { TodoForm } from './view/TodoForm.jsx';
import { Filters } from './view/Filters.jsx';
import { Stats } from './view/Stats.jsx';
import { TodoList } from './view/TodoList.jsx';
import { ImageCard } from './view/ImageCard.jsx';

export default function App() {
    const { visibleTodos, stats, filterId, sortId, filterOptions, sortOptions, error, isLoading, addTodo, toggleTodoById, deleteTodoById, loadFromApi, setFilterId, setSortId, } = useTodoController();
    return (<main className="app">
      <h1 className="app__title">Список задач</h1>
      <ImageCard src="/photo.jpg" title="Мои задачи" text="Моё фото с ноутбука"/>
      <Stats stats={stats}/>
      <TodoForm onAdd={addTodo} error={error} isLoading={isLoading}/>
      <Filters filterOptions={filterOptions} sortOptions={sortOptions} filterId={filterId} sortId={sortId} onFilterChange={setFilterId} onSortChange={setSortId}/>
      <TodoList todos={visibleTodos} onToggle={toggleTodoById} onDelete={deleteTodoById}/>
      <button type="button" className="app__load" onClick={loadFromApi} disabled={isLoading}>
        {isLoading ? 'Загрузка…' : 'Загрузить задачи с API'}
      </button>
    </main>);
}
