import TextField from '../TextField/TextField';
import './Input.scss';

export default function Input(props) {
  return <TextField {...props} multiline={false} />;
}
