import { SafeAreaView } from 'react-native-safe-area-context';
import { FlatList, Image, Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import React, { use, useEffect, useState } from 'react';
import Checkbox from 'expo-checkbox';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ToDoType = {
    id: number;
    title: string;
    completed: boolean;
};

const Home = () => {
        const todoData: ToDoType[] = [
        { id: 1, title: 'Todo 1', completed: false },
        { id: 2, title: 'Todo 2', completed: true },
        { id: 3, title: 'Todo 3', completed: false },
        { id: 4, title: 'Todo 4', completed: true },
        { id: 5, title: 'Todo 5', completed: false },
        { id: 6, title: 'Todo 6', completed: true }
    ];

    const [todos, setTodos] = useState<ToDoType[]>([]);
    const [newTodo, setNewTodo] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [oldTodos, setOldTodos] = useState<ToDoType[]>([]);

    useEffect(() => {
        const loadTodos = async () => {
            try {
                const storedTodos = await AsyncStorage.getItem('my-todos');
                if (storedTodos) {
                    setTodos(JSON.parse(storedTodos));
                    setOldTodos(JSON.parse(storedTodos));
                }
            } catch (error) {
                console.error('Error loading todos:', error);
            }
        };

        loadTodos();
    }, []);

    const handleAddTodo = async () => {
        try{
            const newTodoItem: ToDoType = {
            id: Math.random(),
            title: newTodo,
            completed: false
            };
            todos.push(newTodoItem);
            setTodos(todos);
            setOldTodos(todos);
            await AsyncStorage.setItem('my-todos', JSON.stringify(todos));
            setNewTodo('');
            Keyboard.dismiss();
        } catch (error) {
            console.error('Error adding todo:', error); 
        }
    };

    const handleDeleteTodo = async (id: number) => {
        try {
            const updatedTodos = todos.filter(todo => todo.id !== id);
            await AsyncStorage.setItem('my-todos', JSON.stringify(updatedTodos));
            setTodos(updatedTodos);
            setOldTodos(updatedTodos);
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    };

    const handleToggleTodo = async (id: number) => {
        try {
            const updatedTodos = todos.map(todo => {
                if (todo.id === id) {
                    todo.completed = !todo.completed;
                }
                return todo;
            });
            await AsyncStorage.setItem('my-todos', JSON.stringify(updatedTodos));
            setTodos(updatedTodos);
            setOldTodos(updatedTodos);
        } catch (error) {
            console.error('Error toggling todo:', error);
        }
    };

    const handleSearch = (query: string) => {
        if (query == "") {
            setTodos(oldTodos);
        } else {
            const filteredTodos = todos.filter((todo) => todo.title.toLowerCase().includes(query.toLowerCase()));
            setTodos(filteredTodos);
        }
    };

    useEffect(() => {
        handleSearch(searchQuery);
    }, [searchQuery]);

  return (
    <SafeAreaView style={styles.main}>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => {alert('Menu button pressed')}}>
            <Ionicons name="menu" size={30} color="black" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {alert('Avatar button pressed')}}>
            <Image source={{uri: 'https://xsgames.co/randomusers/avatar.php?g=male'}} style={styles.avatar} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="gray" />
        <TextInput 
          placeholder="Search Bar" 
          style={styles.searchInput} 
          clearButtonMode='always' 
          value={searchQuery}
          onChangeText={(text) => setSearchQuery(text)}
        />
      </View>

      <FlatList
        data={[...todos].reverse()}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => 
        <ToDoItem item={item} handleDeleteTodo={handleDeleteTodo} handleToggleTodo={handleToggleTodo} />
       }/>

        <KeyboardAvoidingView style={styles.footer} behavior='padding' keyboardVerticalOffset={12}>
            <TextInput 
                placeholder='Add New ToDo' 
                value={newTodo} 
                onChangeText={(text) => setNewTodo(text)} 
                style={styles.newToDoInput} 
                autoCorrect={false}
            />
            <TouchableOpacity onPress={handleAddTodo}>
                <Ionicons name="add" size={34} color="#fff"  style={styles.addButton}/>
            </TouchableOpacity>
        </KeyboardAvoidingView>

    </SafeAreaView>
  )
}

export default Home

const ToDoItem = ({item, 
                   handleDeleteTodo, 
                   handleToggleTodo
                }: {
                   item: ToDoType, 
                   handleDeleteTodo: (id: number) => void,
                   handleToggleTodo: (id: number) => void
                }) => {
    return(
        <View style={styles.todoContainer}>
            <View style={styles.todoInfoContainer}>
                <Checkbox value={item.completed} 
                    color={item.completed ? "#4630EB" : undefined}
                    onValueChange={() => handleToggleTodo(item.id)}
                />
                <Text style={[styles.todoText, item.completed && { textDecorationLine: 'line-through' }]}>{item.title}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDeleteTodo(item.id)}>
                <Ionicons name="trash" size={24} color="red" />
            </TouchableOpacity>
          </View>
    )
};

const styles = StyleSheet.create({
    main :{
        flex: 1,
        paddingHorizontal: 20,
        backgroundColor: '#f5f5f5'
    },
    header :{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    avatar :{
        width: 40,
        height: 40,
        borderRadius: 20
    },
    searchBar:{
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: Platform.OS === 'ios' ? 16 : 8,
        borderRadius: 10,
        gap: 10, 
        marginBottom: 20
    },
    searchInput:{
        flex: 1,
        fontSize: 16,
        color: '#333'
    },
    todoContainer:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 10,
        marginBottom: 20
    },
    todoInfoContainer:{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    todoText:{
        fontSize: 16,
        color: '#333'
    },
    footer:{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    newToDoInput:{
        flex: 1,
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 10,
        fontSize: 16,
        color: '#333'
    },
    addButton:{
        backgroundColor: '#4630EB',
        padding: 8,
        borderRadius: 10,
        marginLeft: 10
    },
});