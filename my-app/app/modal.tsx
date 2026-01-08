import { Link } from 'expo-router';
import { StyleSheet,View ,Text, TextInput,FlatList,Button} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';


import { useState,useEffect } from 'react';

const SEARCH_KEY = 'POST_SEARCH_TEXT';

const PostCard=({post}:{post:{userId:number,id:number,title:string,body:string}})=>{
  return (
    <View style={{padding:10,marginVertical:5,backgroundColor:'#f0f0f0',borderRadius:5,width:'100%'}}>
      <Text style={{fontWeight:'bold',fontSize:16,marginBottom:5}}>{post.title}</Text>
      <Text>{post.body}</Text>
    </View>
  )
}

type post={
  id:number,
  title:string,
  body:string
  userId:number
}


export default function ModalScreen() {
  const [posts, setPosts] = useState<post[]>([]);
  const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [filteredPosts, setFilteredPosts] = useState<post[]>([]);
  
  const [postquery, setPostQuery] = useState('');
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
  
      const response = await fetch('https://jsonplaceholder.typicode.com/posts');
      if (!response.ok) throw new Error();
  
      const data = await response.json();
      setPosts(data);
      setFilteredPosts(data);
    } catch {
      setError('Unable to fetch posts. Check your network connection.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleChange = async (text:string) => {
    
    setPostQuery(text);
    await AsyncStorage.setItem(SEARCH_KEY, text);
    const filtered = posts.filter(post => post.title.toLowerCase().includes(text.toLowerCase()) || post.body.includes(text));
    setFilteredPosts(filtered);
  }
  useEffect(() => {
    
    const getPostsAndSearch = async () => {
   
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        if (!response.ok) {
          throw new Error('API Error');
        }
        const data = await response.json();
  
        setPosts(data);
  
        // load saved search text
        const savedSearch = await AsyncStorage.getItem(SEARCH_KEY);
  
        if (savedSearch) {
          setPostQuery(savedSearch);
  
          const filtered = data.filter(
            ( post : post) =>
              post.title.toLowerCase().includes(savedSearch.toLowerCase()) ||
              post.body.toLowerCase().includes(savedSearch.toLowerCase())
          );
  
          setFilteredPosts(filtered);
        } else {
          setFilteredPosts(data);
        }
      } catch (error) {
        console.log(error);
        setError('Unable to fetch posts. Check your network connection.');
      }finally{
        setLoading(false);
      }
    };
  
    getPostsAndSearch();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {loading && <Text>Loading posts...</Text>}

{error && (
  <View style={{ alignItems: 'center', marginTop: 20 }}>
    <Text style={{ color: 'red', marginBottom: 10 }}>
      {error}
    </Text>
    <Button title="Retry" onPress={() => {()=>fetchPosts()}} />
  </View>
)}

{!loading && !error && (
  <FlatList
    data={filteredPosts}
    keyExtractor={(item) => item.id.toString()}
    renderItem={({ item }) => <PostCard post={item} />}
  />
)}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
   
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
