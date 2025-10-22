import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Action = {
  id: string;
  text: string;
  completed: boolean;
};

type Task = {
  id: string;
  title: string;
  date: string;
  actions: Action[];
  isStarted: boolean;
};

export default function TaskListScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskInput, setTaskInput] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [actionInput, setActionInput] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const STORAGE_KEY = '@task_list_storage';

  // Cargar datos al iniciar
  useEffect(() => {
    loadTasks();
  }, []);

  // Guardar datos cada vez que cambian las tareas
  useEffect(() => {
    if (!isLoading) {
      saveTasks();
    }
  }, [tasks]);

  // Cargar tareas desde AsyncStorage
  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedTasks !== null) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.error('Error al cargar tareas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Guardar tareas en AsyncStorage
  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error al guardar tareas:', error);
    }
  };

  // Obtener fecha actual
  const getCurrentDate = () => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return today.toLocaleDateString('es-ES', options);
  };

  // Agregar nueva tarea
  const addTask = () => {
    if (taskInput.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: taskInput.trim(),
        date: getCurrentDate(),
        actions: [],
        isStarted: false,
      };
      setTasks([...tasks, newTask]);
      setTaskInput('');
    }
  };

  // Eliminar tarea
  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  // Abrir modal de acciones
  const openTaskActions = (task: Task) => {
    setSelectedTask(task);
    setModalVisible(true);
  };

  // Cerrar modal
  const closeModal = () => {
    setModalVisible(false);
    setSelectedTask(null);
    setActionInput('');
  };

  // Agregar acción a la tarea seleccionada
  const addAction = () => {
    if (actionInput.trim() && selectedTask) {
      const newAction: Action = {
        id: Date.now().toString(),
        text: actionInput.trim(),
        completed: false,
      };

      setTasks(
        tasks.map(task =>
          task.id === selectedTask.id
            ? { ...task, actions: [...task.actions, newAction] }
            : task
        )
      );

      // Actualizar tarea seleccionada
      setSelectedTask({
        ...selectedTask,
        actions: [...selectedTask.actions, newAction]
      });
      
      setActionInput('');
    }
  };

  // Eliminar acción (solo en modo edición)
  const deleteAction = (actionId: string) => {
    if (selectedTask && !selectedTask.isStarted) {
      const updatedTask = {
        ...selectedTask,
        actions: selectedTask.actions.filter(action => action.id !== actionId)
      };

      setTasks(
        tasks.map(task =>
          task.id === selectedTask.id ? updatedTask : task
        )
      );
      setSelectedTask(updatedTask);
    }
  };

  // Marcar acción como completada (solo cuando está iniciado)
  const toggleAction = (actionId: string) => {
    if (selectedTask && selectedTask.isStarted) {
      const updatedTask = {
        ...selectedTask,
        actions: selectedTask.actions.map(action =>
          action.id === actionId
            ? { ...action, completed: !action.completed }
            : action
        )
      };

      setTasks(
        tasks.map(task =>
          task.id === selectedTask.id ? updatedTask : task
        )
      );
      setSelectedTask(updatedTask);
    }
  };

  // Cambiar modo de la tarea (Empezar/Editar)
  const toggleTaskMode = () => {
    if (selectedTask) {
      const updatedTask = {
        ...selectedTask,
        isStarted: !selectedTask.isStarted
      };

      setTasks(
        tasks.map(task =>
          task.id === selectedTask.id ? updatedTask : task
        )
      );
      setSelectedTask(updatedTask);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Lista de Tareas</Text>
          <Text style={styles.date}>{getCurrentDate()}</Text>
        </View>

        {/* Input para agregar tareas */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Agrega una nueva tarea..."
            value={taskInput}
            onChangeText={setTaskInput}
            onSubmitEditing={addTask}
            returnKeyType="done"
          />
          <Pressable style={styles.addButton} onPress={addTask}>
            <MaterialCommunityIcons name="plus" size={24} color="#fff" />
          </Pressable>
        </View>

        {/* Lista de tareas */}
        <ScrollView 
          style={styles.taskList}
          contentContainerStyle={styles.taskListContent}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Cargando...</Text>
            </View>
          ) : tasks.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons 
                name="clipboard-text-outline" 
                size={64} 
                color="#d1d5db" 
              />
              <Text style={styles.emptyText}>No hay tareas aún</Text>
              <Text style={styles.emptySubtext}>
                Agrega tu primera tarea para comenzar
              </Text>
            </View>
          ) : (
            tasks.map((task) => {
              const completedActions = task.actions.filter(a => a.completed).length;
              const totalActions = task.actions.length;

              return (
                <Pressable
                  key={task.id}
                  style={styles.taskCard}
                  onPress={() => openTaskActions(task)}
                >
                  <View style={styles.taskContent}>
                    <MaterialCommunityIcons 
                      name="format-list-checks" 
                      size={24} 
                      color="#3b82f6" 
                    />
                    <View style={styles.taskInfo}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      <Text style={styles.taskDate}>{task.date}</Text>
                      {totalActions > 0 && (
                        <Text style={styles.taskProgress}>
                          {completedActions}/{totalActions} acciones completadas
                        </Text>
                      )}
                      {totalActions === 0 && (
                        <Text style={styles.taskNoActions}>
                          Sin acciones aún
                        </Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.taskActions}>
                    {task.isStarted && (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>En progreso</Text>
                      </View>
                    )}
                    <Pressable
                      style={styles.deleteTaskButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        deleteTask(task.id);
                      }}
                    >
                      <MaterialCommunityIcons 
                        name="delete-outline" 
                        size={22} 
                        color="#ef4444" 
                      />
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      </View>

      {/* Modal de Acciones */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Header del Modal con fecha */}
            <View style={styles.modalHeader}>
              <Pressable onPress={closeModal}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="#111827" />
              </Pressable>
              <View style={styles.modalTitleContainer}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {selectedTask?.title}
                </Text>
                <Text style={styles.modalDate}>{selectedTask?.date}</Text>
              </View>
              <View style={{ width: 24 }} />
            </View>

            {/* Input para agregar acciones y botón Empezar/Editar en la misma fila */}
            {selectedTask && !selectedTask.isStarted && (
              <View style={styles.actionInputRow}>
                <TextInput
                  style={styles.actionInput}
                  placeholder="Agrega una acción..."
                  value={actionInput}
                  onChangeText={setActionInput}
                  onSubmitEditing={addAction}
                  returnKeyType="done"
                />
                <Pressable style={styles.addActionButton} onPress={addAction}>
                  <MaterialCommunityIcons name="plus" size={20} color="#fff" />
                </Pressable>
                <Pressable 
                  style={styles.startButtonInline}
                  onPress={toggleTaskMode}
                >
                  <MaterialCommunityIcons name="play" size={18} color="#fff" />
                </Pressable>
              </View>
            )}

            {/* Botón Editar (solo cuando está iniciado) */}
            {selectedTask && selectedTask.isStarted && (
              <Pressable 
                style={styles.editButtonFull}
                onPress={toggleTaskMode}
              >
                <MaterialCommunityIcons name="pencil" size={20} color="#fff" />
                <Text style={styles.modeButtonText}>Editar</Text>
              </Pressable>
            )}

            {/* Lista de Acciones */}
            <ScrollView 
              style={styles.actionsList}
              showsVerticalScrollIndicator={false}
            >
              {selectedTask && selectedTask.actions.length === 0 ? (
                <View style={styles.emptyActions}>
                  <MaterialCommunityIcons 
                    name="playlist-check" 
                    size={48} 
                    color="#d1d5db" 
                  />
                  <Text style={styles.emptyActionsText}>
                    No hay acciones aún
                  </Text>
                </View>
              ) : (
                selectedTask?.actions.map((action) => (
                  <View 
                    key={action.id}
                    style={[
                      styles.actionItem,
                      action.completed && styles.actionItemCompleted
                    ]}
                  >
                    {/* Checkbox (solo visible cuando está iniciado) */}
                    {selectedTask.isStarted && (
                      <Pressable
                        style={[
                          styles.actionCheckbox,
                          action.completed && styles.actionCheckboxChecked
                        ]}
                        onPress={() => toggleAction(action.id)}
                      >
                        {action.completed && (
                          <MaterialCommunityIcons 
                            name="check" 
                            size={16} 
                            color="#fff" 
                          />
                        )}
                      </Pressable>
                    )}

                    {/* Texto de la acción */}
                    <Text 
                      style={[
                        styles.actionText,
                        action.completed && styles.actionTextCompleted,
                        selectedTask.isStarted && styles.actionTextWithCheckbox
                      ]}
                      numberOfLines={2}
                    >
                      {action.text}
                    </Text>

                    {/* Botón eliminar (solo visible cuando NO está iniciado) */}
                    {!selectedTask.isStarted && (
                      <Pressable
                        style={styles.deleteActionButton}
                        onPress={() => deleteAction(action.id)}
                      >
                        <MaterialCommunityIcons 
                          name="delete-outline" 
                          size={22} 
                          color="#ef4444" 
                        />
                      </Pressable>
                    )}
                  </View>
                ))
              )}
            </ScrollView>

            {/* Footer con contador */}
            {selectedTask && selectedTask.actions.length > 0 && (
              <View style={styles.modalFooter}>
                <Text style={styles.footerText}>
                  {selectedTask.actions.filter(a => a.completed).length} de{' '}
                  {selectedTask.actions.length} completadas
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  inputContainer: {
    flexDirection: 'row',
    marginTop: 20,
    marginBottom: 20,
    gap: 10,
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  addButton: {
    width: 50,
    height: 50,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  taskList: {
    flex: 1,
  },
  taskListContent: {
    paddingBottom: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9ca3af',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#d1d5db',
    marginTop: 4,
  },

  // Loading styles (agregados para evitar errores de tipo)
  loadingContainer: {
    alignItems: 'center',
    paddingTop: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },

  taskCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  taskInfo: {
    flex: 1,
    marginLeft: 12,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  taskDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  taskProgress: {
    fontSize: 13,
    color: '#10b981',
    fontWeight: '500',
  },
  taskNoActions: {
    fontSize: 13,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  statusBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
  },
  deleteTaskButton: {
    padding: 4,
    marginLeft: 'auto',
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  modalDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  actionInputRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 8,
    alignItems: 'center',
  },
  actionInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  addActionButton: {
    width: 44,
    height: 44,
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButtonInline: {
    width: 44,
    height: 44,
    backgroundColor: '#10b981',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  editButtonFull: {
    flexDirection: 'row',
    height: 44,
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#f59e0b',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  modeButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  actionsList: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 16,
  },
  emptyActions: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyActionsText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 12,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionItemCompleted: {
    opacity: 0.6,
    backgroundColor: '#f3f4f6',
  },
  actionCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionCheckboxChecked: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 20,
  },
  actionTextWithCheckbox: {
    flex: 1,
  },
  actionTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  deleteActionButton: {
    padding: 4,
    marginLeft: 8,
  },
  modalFooter: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
});