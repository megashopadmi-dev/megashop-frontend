// use the plugin you want, this is just an example
import customParseFormat from 'dayjs/plugin/customParseFormat'

export default ({ app: { $dayjs } }) => {
  $dayjs.extend(customParseFormat)
}
