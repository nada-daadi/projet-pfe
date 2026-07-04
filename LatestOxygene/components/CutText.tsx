import React, {useState} from 'react';
import {TouchableOpacity} from 'react-native';
import {Text} from '../components';
import {useTheme, useTranslation} from '../hooks';

const TruncatedText = ({text, maxLength}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const {colors} = useTheme();
  const labelColor = colors.text;
  const {t} = useTranslation();

  let truncatedText = text;
  let displayText = text;

  if (text && text.length > maxLength) {
    truncatedText = text.substring(0, maxLength) + '...';
    displayText = isExpanded ? text : truncatedText;
  }

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      <Text color={labelColor} marginBottom={10}>
        {displayText}
        {truncatedText !== text && (
          <TouchableOpacity onPress={toggleExpanded}>
            <Text style={{textAlign: 'right'}} size={12} color={colors.primary}>
              {!isExpanded && t('common.showMore')}
            </Text>
          </TouchableOpacity>
        )}
      </Text>
      {truncatedText !== text && (
        <TouchableOpacity onPress={toggleExpanded}>
          <Text style={{textAlign: 'right'}} size={12} color={colors.primary}>
            {isExpanded && t('common.showLess')}
          </Text>
        </TouchableOpacity>
      )}
    </>
  );
};

export default TruncatedText;
