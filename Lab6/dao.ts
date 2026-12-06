import model from "./model";

export default function TodosDao() {
  const findAllTodos = () => model.find().lean();
  const findCompletedTodos = () => model.find({ completed: true }).lean();
  const findTodoById = (id: string) => model.findById(id).lean();
  const createTodo = async (todo: { title: string; description?: string; completed?: boolean }) => {
    const created = await model.create(todo);
    return created.toObject();
  };
  const updateTodo = (id: string, updates: object) =>
    model.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  const deleteTodo = async (id: string) => {
    const result = await model.deleteOne({ _id: id });
    return result.deletedCount > 0;
  };
  return { findAllTodos, findCompletedTodos, findTodoById, createTodo, updateTodo, deleteTodo };
}
