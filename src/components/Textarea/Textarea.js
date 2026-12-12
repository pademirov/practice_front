import TextField from '../TextField/TextField';
import './Textarea.scss';

export default function Textarea(props) {
  return <TextField {...props} multiline />;
}
