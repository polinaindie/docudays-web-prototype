const a = await figma.getNodeByIdAsync('63:57121');
return {styles:Object.keys(dd.styles).filter(k=>/Title|Body|Headline|Large|Callout/.test(k)), alert: Object.keys(a.componentPropertyDefinitions), variants:a.children.map(c=>c.name)};
