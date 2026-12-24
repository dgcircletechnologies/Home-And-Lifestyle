import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { categoryVisibility, branchIds } from '../categories/category-visibility';
import { activeAutomaticPromotionWhere, promotionDiscountLabel } from '../promotions/public-promotion';
import { productSearchWhere } from './product-search';
import { productRatingSummaryMap } from './product-rating';

export type ShopInput = { category?: string; material?: string; colour?: string; room?: string; style?: string; size?: string; finish?: string; tag?: string; collection?: string; featured?: 'true'; stock?: 'true'; sale?: 'true'; min?: number; max?: number; sort: 'newest'|'price-asc'|'price-desc'|'name-asc'|'name-desc'; page: number; pageSize: number; search?: string; giftable?: 'true'; includeCategoryRows?: boolean };
const groups = ['category','material','colour','room','style','size','finish','tag','collection'] as const;
type Group = typeof groups[number];
const selectedValues = (value?: string) => (value ?? '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
const saving = (rule: { kind: string; amountPaise: number|null; percentBasisPoints: number|null }, price: number) => Math.min(price, rule.kind === 'FIXED' ? rule.amountPaise ?? 0 : Math.floor((price * (rule.percentBasisPoints ?? 0) + 5000) / 10000));
@Injectable()
export class ShopService {
  constructor(private readonly db: PrismaService) {}
  async list(input: ShopInput) {
    const now = new Date(), tree = await categoryVisibility(this.db);
    const categories = tree.categories.filter(item => tree.isActive(item.id));
    const branch = new Map(categories.map(item => [item.slug, new Set(branchIds(tree,item.id))]));
    const activeIds = categories.map(item => item.id);
    const [products, promotions] = await Promise.all([
      this.db.product.findMany({ where: { status: 'PUBLISHED', categories: { some: { categoryId: { in: activeIds } } }, variants: { some: {} }, ...(input.search ? productSearchWhere(input.search) : {}) }, select: {
        id:true,name:true,slug:true,createdAt:true,isFeatured:true,giftWrapEligible:true,materials:true,
        images:{orderBy:[{position:'asc' as const},{id:'asc' as const}],take:2,select:{url:true,altText:true}},
        attributes:{select:{key:true,textValue:true}}, categories:{select:{categoryId:true,category:{select:{name:true,slug:true}}}},
        tags:{select:{tag:{select:{name:true,slug:true}}}}, collections:{select:{collection:{select:{name:true,slug:true,startsAt:true,endsAt:true}}}},
        variants:{select:{id:true,sku:true,pricePaise:true,stockQuantity:true,attributes:true,optionCombinationKey:true,images:{orderBy:[{position:'asc' as const},{id:'asc' as const}],take:1,select:{url:true,altText:true}},selections:{select:{value:{select:{label:true,option:{select:{key:true}}}}}}}},
      }}),
      this.db.promotion.findMany({where:activeAutomaticPromotionWhere(now),select:{id:true,productId:true,categoryId:true,kind:true,amountPaise:true,percentBasisPoints:true}}),
    ]);
    const selected = new Map<Group,string[]>(groups.map(group => [group,selectedValues(input[group])]))
    if (input.collection === 'new-arrivals') selected.set('collection', []);
    const options = new Map<Group,Map<string,string>>(groups.map(group => [group,new Map()]));
    const entries = products.map(product => {
      const ids = product.categories.map(link => link.categoryId).filter(id => activeIds.includes(id));
      const common = new Map<Group,Map<string,string>>(groups.map(group => [group,new Map()]));
      const add = (group:Group,value:string,label=value) => common.get(group)!.set(value.toLowerCase(),label);
      categories.forEach(category => { if(ids.some(id => branch.get(category.slug)!.has(id))) add('category',category.slug,category.name); });
      product.materials.forEach(value => add('material',value));
      product.attributes.forEach(attribute => { const key=attribute.key.toLowerCase() as Group; if(groups.includes(key) && attribute.textValue) add(key,attribute.textValue); });
      product.tags.forEach(link => add('tag',link.tag.slug,link.tag.name));
      product.collections.forEach(link => { const value=link.collection; if((!value.startsAt||value.startsAt<=now)&&(!value.endsAt||value.endsAt>now)) add('collection',value.slug,value.name); });
      const rules=promotions.filter(rule => rule.productId===product.id || (rule.categoryId && ids.some(id => branch.get(tree.byId.get(rule.categoryId!)?.slug ?? '')?.has(id))));
      const variants=product.variants.map(variant => {
        const facets=new Map<Group,Map<string,string>>(groups.map(group => [group,new Map(common.get(group))]));
        variant.selections.forEach(selection => { const key=selection.value.option.key.toLowerCase() as Group; if(groups.includes(key)) facets.get(key)!.set(selection.value.label.toLowerCase(),selection.value.label); });
        if (Array.isArray(variant.attributes)) variant.attributes.forEach(row => { if (row && typeof row === 'object' && !Array.isArray(row) && 'title' in row && 'value' in row && typeof row.title === 'string' && typeof row.value === 'string') { const key = row.title.toLowerCase() as Group; if (groups.includes(key)) facets.get(key)!.set(row.value.toLowerCase(), row.value); } });
        const best=rules.map(rule => ({id:rule.id,rule,amount:saving(rule,variant.pricePaise)})).sort((a,b)=>b.amount-a.amount||a.id.localeCompare(b.id))[0];
        const discount=best?.amount ?? 0;
        const discountLabel=discount > 0 && best ? promotionDiscountLabel(best.rule) : null;
        for(const group of groups) for(const [value,label] of facets.get(group)!) options.get(group)!.set(value,label);
        return { ...variant, facets, price:variant.pricePaise-discount, original:discount?variant.pricePaise:null, discountLabel };
      });
      return { product,ids,variants };
    });
    const match = (entry:typeof entries[number], includePrice = true) => {
      if(input.giftable && !entry.product.giftWrapEligible) return [];
      if(input.featured && !entry.product.isFeatured) return [];
      if(input.collection === 'new-arrivals' && !entry.product.tags.some(link => link.tag.slug === 'new-arrival' || link.tag.slug === 'new-arrivals')) return [];
      return entry.variants.filter(variant => (!input.stock||variant.stockQuantity>0) && (!input.sale||variant.original!==null) && (!includePrice||input.min===undefined||variant.price>=input.min*100) && (!includePrice||input.max===undefined||variant.price<=input.max*100) && groups.every(group => !selected.get(group)!.length || selected.get(group)!.some(value => variant.facets.get(group)!.has(value))));
    };
    const highestPricePaise = entries.reduce((highest, entry) => match(entry, false).reduce((value, variant) => Math.max(value, variant.price), highest), 0);
    const matchedEntries = entries.flatMap(entry => {
      const variants = match(entry).sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
      return variants.length ? [{ entry, variants }] : [];
    });
    const ratings = await productRatingSummaryMap(this.db, matchedEntries.map(({ entry }) => entry.product.id));
    const cards=matchedEntries.map(({ entry, variants }) => { const cheapest=variants[0]; const rating = ratings.get(entry.product.id); return {id:entry.product.id,name:entry.product.name,slug:entry.product.slug,createdAt:entry.product.createdAt,image:entry.product.images[0]??cheapest.images[0]??null,primaryImage:entry.product.images[0]??cheapest.images[0]??null,secondaryImage:entry.product.images[1]??null,images:entry.product.images,minPricePaise:cheapest.price,maxPricePaise:variants.at(-1)!.price,compareAtPricePaise:cheapest.original,discountLabel:cheapest.discountLabel,variantCount:entry.product.variants.length,variants:entry.variants.map(variant=>({id:variant.id,sku:variant.sku,pricePaise:variant.pricePaise,effectivePricePaise:variant.price,compareAtPricePaise:variant.original,stockQuantity:variant.stockQuantity,available:variant.stockQuantity>0,attributes:variant.attributes??[],optionCombinationKey:variant.optionCombinationKey})),available:variants.some(v=>v.stockQuantity>0),categories:entry.product.categories.filter(link=>activeIds.includes(link.categoryId)).map(link=>link.category),categorySlugs:[...variants[0].facets.get('category')!.keys()],averageRating:rating?.averageRating??null,reviewCount:rating?.reviewCount??0}; });
    cards.sort((a,b)=>{let order=0;if(input.sort==='price-asc')order=a.minPricePaise-b.minPricePaise;else if(input.sort==='price-desc')order=b.minPricePaise-a.minPricePaise;else if(input.sort==='name-asc')order=a.name.localeCompare(b.name,undefined,{sensitivity:'base'});else if(input.sort==='name-desc')order=b.name.localeCompare(a.name,undefined,{sensitivity:'base'});else order=b.createdAt.getTime()-a.createdAt.getTime();return order||a.id.localeCompare(b.id);});
    const total=cards.length,totalPages=Math.ceil(total/input.pageSize),page=Math.min(input.page,Math.max(1,totalPages));
    const filters=Object.fromEntries(groups.map(group=>[group,[...options.get(group)!].map(([value,label])=>({value,label})).sort((a,b)=>a.label.localeCompare(b.label))]));
    const onSale = entries.some(entry => entry.variants.some(variant => variant.original !== null));
    const homeCategories = categories.filter(category => category.showOnHomePage).sort((a, b) => {
      const aNav = a.showInStorefrontNav && a.storefrontNavPosition !== null;
      const bNav = b.showInStorefrontNav && b.storefrontNavPosition !== null;
      if (aNav && bNav) return (a.storefrontNavPosition ?? 0) - (b.storefrontNavPosition ?? 0);
      if (aNav) return -1;
      if (bNav) return 1;
      return 0;
    });
    const categoryRows = input.includeCategoryRows ? homeCategories.map(category => ({ slug: category.slug, products: cards.filter(card => card.categorySlugs.includes(category.slug)).slice(0, 4) })).filter(row => row.products.length) : undefined;
    return {items:cards.slice((page-1)*input.pageSize,page*input.pageSize),total,totalPages,page,pageSize:input.pageSize,highestPricePaise,filters,onSale,...(categoryRows ? {categoryRows} : {})};
  }
}
